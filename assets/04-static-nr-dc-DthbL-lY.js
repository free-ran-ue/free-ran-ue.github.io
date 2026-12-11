import{i as e,m as t,n,o as r,r as i}from"./index-A9mx-xxU.js";var a=t(),o=`Static NR-DC`;function s(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`h1`,{id:`static-nr-dc`,children:`Static NR-DC`}),(0,a.jsx)(i,{type:`Note`,children:(0,a.jsxs)(`p`,{children:[`Static NR-DC means the DC feature (two tunnels in one PDU Session) will be established during the`,` `,(0,a.jsx)(`strong`,{children:`PDU Session Establishment Procedure`})]})}),(0,a.jsx)(r,{id:`at-gnb`,children:`At gNB`}),(0,a.jsxs)(`p`,{children:[`Static NR-DC has no trigger: it is set up during PDU session establishment. So the master gNB dials the secondary gNB at `,(0,a.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,a.jsx)(`code`,{children:`xnDialPort`}),` of its configuration, which is only required when `,(0,a.jsx)(`code`,{children:`staticNrdc`}),` is `,(0,a.jsx)(`code`,{children:`true`}),`. Dynamic NR-DC and Xn handover get the Xn dial target from the API instead (see`,` `,(0,a.jsx)(n,{href:`/doc-design-document/02-gnb/#xn-interface`,children:`Xn Interface`}),`).`]}),(0,a.jsxs)(`p`,{children:[`On a gNB with `,(0,a.jsx)(`code`,{children:`staticNrdc: true`}),`, every new UE starts with NR-DC activated. In the PDU Session Establishment procedure, after the master gNB receives the`,` `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupRequest`}),`, it forwards this request to the secondary gNB via the Xn interface.`]}),(0,a.jsx)(`p`,{children:`The master gNB extracts the first UL TEID, and the secondary gNB extracts the second UL TEID from the request.`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`For master gNB (`,(0,a.jsx)(`code`,{children:`pduSessionResourceSetupProcessor`}),` in`,` `,(0,a.jsx)(`code`,{children:`gnb/ngapDispatcher.go`}),`):`]}),(0,a.jsx)(e,{lang:`go`,code:`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`}),(0,a.jsxs)(`p`,{children:[`No Xn peer is bound to a static NR-DC UE, so `,(0,a.jsx)(`code`,{children:`resolveXnPeer`}),` returns the configuration`,` `,(0,a.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,a.jsx)(`code`,{children:`xnDialPort`}),`.`]})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`For secondary gNB (`,(0,a.jsx)(`code`,{children:`xnPduSessionResourceSetupProcessor`}),` in `,(0,a.jsx)(`code`,{children:`gnb/xn.go`}),`):`]}),(0,a.jsx)(e,{lang:`go`,code:`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`})]})]}),(0,a.jsxs)(`p`,{children:[`After the secondary gNB allocates a DL TEID for the XnUe and extracts the UL TEID from`,` `,(0,a.jsx)(`code`,{children:`AdditionalULNGUUPTNLInformation.List[0]`}),`, it formats its DL TEID as a`,` `,(0,a.jsx)(`code`,{children:`QosFlowPerTNLInformationItem`}),`, and replies it to the master gNB in the`,` `,(0,a.jsx)(`code`,{children:`xnDcResponse`}),` envelope (`,(0,a.jsx)(`code`,{children:`data`}),`, with its RAN data plane address in`,` `,(0,a.jsx)(`code`,{children:`ranDataPlaneIp`}),` / `,(0,a.jsx)(`code`,{children:`ranDataPlanePort`}),`, see`,` `,(0,a.jsx)(n,{href:`/doc-design-document/02-gnb/#xn-interface`,children:`Xn Interface`}),`):`]}),(0,a.jsx)(e,{lang:`go`,code:`func buildDCQosFlowPerTNLInformationItem(dlTeid []byte, ranN3Ip string) ie.QosFlowPerTNLInformationItem {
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
err = g.writeXnDcResponse(conn, imsi, dcQosFlowPerTNLInformationMarshal, true)`}),(0,a.jsxs)(`p`,{children:[`When the master gNB receives the response, it decodes the envelope (`,(0,a.jsx)(`code`,{children:`parseXnDcResponse`}),`), keeps the secondary gNB's RAN data plane address in the `,(0,a.jsx)(`code`,{children:`RanUe`}),`, and puts the item into`,` `,(0,a.jsx)(`code`,{children:`AdditionalDLQosFlowPerTNLInformation`}),` of the`,` `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupResponseTransfer`}),` (`,(0,a.jsx)(`code`,{children:`buildPduSessionResourceSetupResponseTransfer`}),` in `,(0,a.jsx)(`code`,{children:`gnb/ngapBuilder.go`}),`) and sends the response back to the core network.`]}),(0,a.jsxs)(`p`,{children:[`For the core network's implementation, please refer to:`,` `,(0,a.jsx)(n,{href:`https://free5gc.org/doc/NR-DC/nrdc/#reference`,children:`NR-DC Design Document`}),`.`]}),(0,a.jsx)(r,{id:`at-ue`,children:`At UE`}),(0,a.jsx)(`p`,{children:`The UE does not configure static NR-DC or the secondary gNB. It starts in single connection, and the master gNB turns NR-DC on:`}),(0,a.jsxs)(`ol`,{children:[(0,a.jsx)(`li`,{children:(0,a.jsxs)(`p`,{children:[`The secondary gNB gives its RAN data plane address in the Xn reply to the`,` `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupRequest`}),`, and the master gNB keeps it in the `,(0,a.jsx)(`code`,{children:`RanUe`}),`.`]})}),(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`When the UE's initial packet arrives at the master gNB data plane (`,(0,a.jsx)(`code`,{children:`handleUeDataPlaneInitialPacket`}),` in `,(0,a.jsx)(`code`,{children:`gnb/gnb.go`}),`), the master gNB sends the`,` `,(0,a.jsx)(`code`,{children:`tunnel update`}),` message with the address:`]}),(0,a.jsx)(e,{lang:`go`,code:`if ranUe, ok := ue.(*RanUe); ok && g.staticNrdc && ranUe.IsNrdcActivated() {
    err := g.sendTunnelUpdate(ranUe, true)
}`}),(0,a.jsx)(`p`,{children:`It is sent after the initial packet, so it never shares a read with the NAS PDU Session Establishment Accept on the control plane.`})]}),(0,a.jsx)(`li`,{children:(0,a.jsxs)(`p`,{children:[`The UE connects to the secondary gNB data plane and turns NR-DC on, the same as dynamic NR-DC. See`,` `,(0,a.jsx)(n,{href:`/doc-design-document/05-dynamic-nr-dc/#at-ue`,children:`Dynamic NR-DC`}),`.`]})})]}),(0,a.jsxs)(`p`,{children:[`The QoS rule of the PDU Session Establishment Accept gives the flow for the secondary gNB (`,(0,a.jsx)(`code`,{children:`u.nrdc.specifiedFlow`}),`). In the data plane, when reading raw packets from the TUN device, every packet goes through a destination IP filter. If the packet matches the flow, it is sent to the secondary gNB; otherwise, it is sent to the master gNB by default.`]}),(0,a.jsx)(e,{lang:`go`,code:`if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
    n, err := u.dcRanDataPlaneConn.Write(buffer)
} else {
    n, err := u.getRanDataPlaneConn().Write(buffer)
}`})]})}export{s as default,o as title};