# Static NR-DC

> [!Note]
> Static NR-DC means the DC feature (two tunnels in one PDU Session) will be established during the **PDU Session Establishment Procedure**

## At gNB

Static NR-DC has no trigger: it is set up during PDU session establishment. So the master gNB dials the secondary gNB at `xnDialIp` / `xnDialPort` of its configuration, which is only required when `staticNrdc` is `true`. Dynamic NR-DC and Xn handover get the Xn dial target from the API instead (see [Xn Interface](02-gnb.md#xn-interface)).

On a gNB with `staticNrdc: true`, every new UE starts with NR-DC activated. In the PDU Session Establishment procedure, after the master gNB receives the `PDUSessionResourceSetupRequest`, it forwards this request to the secondary gNB via the Xn interface.

The master gNB extracts the first UL TEID, and the secondary gNB extracts the second UL TEID from the request.

- For master gNB (`pduSessionResourceSetupProcessor` in `gnb/ngapDispatcher.go`):

    ```go
    for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
        if item.ULNGUUPTNLInformation == nil {
            continue
        }
        if gtpTunnel, ok := item.ULNGUUPTNLInformation.Choice.(*ie.GTPTunnel); ok && gtpTunnel.GTPTEID != nil {
            ranUe.SetUlTeid(gtpTunnel.GTPTEID.Value)
        }
    }

    if ranUe.IsNrdcActivated() {
        var dcRanDataPlane *model.TunnelUpdate
        if qosFlowPerTNLInformationItem, dcRanDataPlane, err = g.xnPduSessionResourceSetupRequestTransfer(g.resolveXnPeer(ranUe.GetXnPeer()), ranUe.GetMobileIdentityIMSI(), ngapRaw); err == nil {
            ranUe.SetDcRanDataPlane(dcRanDataPlane)
        }
    }
    ```

    No Xn peer is bound to a static NR-DC UE, so `resolveXnPeer` returns the configuration `xnDialIp` / `xnDialPort`.

- For secondary gNB (`xnPduSessionResourceSetupProcessor` in `gnb/xn.go`):

    ```go
    for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
        if item.AdditionalULNGUUPTNLInformation == nil || len(item.AdditionalULNGUUPTNLInformation.List) == 0 {
            continue
        }
        nguUpTnlInformation := item.AdditionalULNGUUPTNLInformation.List[0].NGUUPTNLInformation
        if nguUpTnlInformation == nil {
            continue
        }
        if gtpTunnel, ok := nguUpTnlInformation.Choice.(*ie.GTPTunnel); ok && gtpTunnel.GTPTEID != nil {
            xnUe.SetUlTeid(gtpTunnel.GTPTEID.Value)
        }
    }
    ```

After the secondary gNB allocates a DL TEID for the XnUe and extracts the UL TEID from `AdditionalULNGUUPTNLInformation.List[0]`, it formats its DL TEID as a `QosFlowPerTNLInformationItem`, and replies it to the master gNB in the `xnDcResponse` envelope (`data`, with its RAN data plane address in `ranDataPlaneIp` / `ranDataPlanePort`, see [Xn Interface](02-gnb.md#xn-interface)):

```go
func buildDCQosFlowPerTNLInformationItem(dlTeid []byte, ranN3Ip string) ie.QosFlowPerTNLInformationItem {
    return ie.QosFlowPerTNLInformationItem{
        QosFlowPerTNLInformation: &ie.QosFlowPerTNLInformation{
            UPTransportLayerInformation: &ie.UPTransportLayerInformation{
                Choice: &ie.GTPTunnel{
                    GTPTEID:               &ie.GTPTEID{Value: dlTeid},
                    TransportLayerAddress: &ie.TransportLayerAddress{Value: ngapConvertIPAddressToNgap(ranN3Ip)},
                },
            },
            AssociatedQosFlowList: &ie.AssociatedQosFlowList{
                List: []ie.AssociatedQosFlowItem{
                    {QosFlowIdentifier: &ie.QosFlowIdentifier{Value: 1}},
                },
            },
        },
    }
}

dcQosFlowPerTNLInformationMarshal, err := ie.MarshalBinary(&dcQosFlowPerTNLInformationItem)
err = g.writeXnDcResponse(conn, imsi, dcQosFlowPerTNLInformationMarshal, true)
```

When the master gNB receives the response, it decodes the envelope (`parseXnDcResponse`), keeps the secondary gNB's RAN data plane address in the `RanUe`, and puts the item into `AdditionalDLQosFlowPerTNLInformation` of the `PDUSessionResourceSetupResponseTransfer` (`buildPduSessionResourceSetupResponseTransfer` in `gnb/ngapBuilder.go`) and sends the response back to the core network.

For the core network's implementation, please refer to: [NR-DC Design Document](https://free5gc.org/doc/NR-DC/nrdc/#reference).

## At UE

The UE does not configure static NR-DC or the secondary gNB. It starts in single connection, and the master gNB turns NR-DC on:

1. The secondary gNB gives its RAN data plane address in the Xn reply to the `PDUSessionResourceSetupRequest`, and the master gNB keeps it in the `RanUe`.
2. When the UE's initial packet arrives at the master gNB data plane (`handleUeDataPlaneInitialPacket` in `gnb/gnb.go`), the master gNB sends the `tunnel update` message with the address:

    ```go
    if ranUe, ok := ue.(*RanUe); ok && g.staticNrdc && ranUe.IsNrdcActivated() {
        err := g.sendTunnelUpdate(ranUe, true)
    }
    ```

    It is sent after the initial packet, so it never shares a read with the NAS PDU Session Establishment Accept on the control plane.

3. The UE connects to the secondary gNB data plane and turns NR-DC on, the same as dynamic NR-DC. See [Dynamic NR-DC](05-dynamic-nr-dc.md#at-ue).

The QoS rule of the PDU Session Establishment Accept gives the flow for the secondary gNB (`u.nrdc.specifiedFlow`). In the data plane, when reading raw packets from the TUN device, every packet goes through a destination IP filter. If the packet matches the flow, it is sent to the secondary gNB; otherwise, it is sent to the master gNB by default.

```go
if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
    n, err := u.dcRanDataPlaneConn.Write(buffer)
} else {
    n, err := u.getRanDataPlaneConn().Write(buffer)
}
```
