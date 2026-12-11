import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Static NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="static-nr-dc">Static NR-DC</h1>

      <Callout type="Note">
        <p>
          Static NR-DC means the DC feature (two tunnels in one PDU Session) will be established during the{' '}
          <strong>PDU Session Establishment Procedure</strong>
        </p>
      </Callout>

      <H2 id="at-gnb">At gNB</H2>

      <p>
        Static NR-DC has no trigger: it is set up during PDU session establishment. So the master gNB dials
        the secondary gNB at <code>xnDialIp</code> / <code>xnDialPort</code> of its configuration, which is
        only required when <code>staticNrdc</code> is <code>true</code>. Dynamic NR-DC and Xn handover get the
        Xn dial target from the API instead (see{' '}
        <A href="/doc-design-document/02-gnb/#xn-interface">Xn Interface</A>).
      </p>

      <p>
        On a gNB with <code>staticNrdc: true</code>, every new UE starts with NR-DC activated. In the PDU
        Session Establishment procedure, after the master gNB receives the{' '}
        <code>PDUSessionResourceSetupRequest</code>, it forwards this request to the secondary gNB via the Xn
        interface.
      </p>

      <p>
        The master gNB extracts the first UL TEID, and the secondary gNB extracts the second UL TEID from the
        request.
      </p>

      <ul>
        <li>
          <p>
            For master gNB (<code>pduSessionResourceSetupProcessor</code> in{' '}
            <code>gnb/ngapDispatcher.go</code>):
          </p>

          <CodeBlock
            lang="go"
            code={`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`}
          />

          <p>
            No Xn peer is bound to a static NR-DC UE, so <code>resolveXnPeer</code> returns the configuration{' '}
            <code>xnDialIp</code> / <code>xnDialPort</code>.
          </p>
        </li>

        <li>
          <p>
            For secondary gNB (<code>xnPduSessionResourceSetupProcessor</code> in <code>gnb/xn.go</code>):
          </p>

          <CodeBlock
            lang="go"
            code={`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`}
          />
        </li>
      </ul>

      <p>
        After the secondary gNB allocates a DL TEID for the XnUe and extracts the UL TEID from{' '}
        <code>AdditionalULNGUUPTNLInformation.List[0]</code>, it formats its DL TEID as a{' '}
        <code>QosFlowPerTNLInformationItem</code>, and replies it to the master gNB in the{' '}
        <code>xnDcResponse</code> envelope (<code>data</code>, with its RAN data plane address in{' '}
        <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>, see{' '}
        <A href="/doc-design-document/02-gnb/#xn-interface">Xn Interface</A>):
      </p>

      <CodeBlock
        lang="go"
        code={`func buildDCQosFlowPerTNLInformationItem(dlTeid []byte, ranN3Ip string) ie.QosFlowPerTNLInformationItem {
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
err = g.writeXnDcResponse(conn, imsi, dcQosFlowPerTNLInformationMarshal, true)`}
      />

      <p>
        When the master gNB receives the response, it decodes the envelope (<code>parseXnDcResponse</code>),
        keeps the secondary gNB's RAN data plane address in the <code>RanUe</code>, and puts the item into{' '}
        <code>AdditionalDLQosFlowPerTNLInformation</code> of the{' '}
        <code>PDUSessionResourceSetupResponseTransfer</code> (
        <code>buildPduSessionResourceSetupResponseTransfer</code> in <code>gnb/ngapBuilder.go</code>) and
        sends the response back to the core network.
      </p>

      <p>
        For the core network's implementation, please refer to:{' '}
        <A href="https://free5gc.org/doc/NR-DC/nrdc/#reference">NR-DC Design Document</A>.
      </p>

      <H2 id="at-ue">At UE</H2>

      <p>
        The UE does not configure static NR-DC or the secondary gNB. It starts in single connection, and the
        master gNB turns NR-DC on:
      </p>

      <ol>
        <li>
          <p>
            The secondary gNB gives its RAN data plane address in the Xn reply to the{' '}
            <code>PDUSessionResourceSetupRequest</code>, and the master gNB keeps it in the <code>RanUe</code>
            .
          </p>
        </li>

        <li>
          <p>
            When the UE's initial packet arrives at the master gNB data plane (
            <code>handleUeDataPlaneInitialPacket</code> in <code>gnb/gnb.go</code>), the master gNB sends the{' '}
            <code>tunnel update</code> message with the address:
          </p>

          <CodeBlock
            lang="go"
            code={`if ranUe, ok := ue.(*RanUe); ok && g.staticNrdc && ranUe.IsNrdcActivated() {
    err := g.sendTunnelUpdate(ranUe, true)
}`}
          />

          <p>
            It is sent after the initial packet, so it never shares a read with the NAS PDU Session
            Establishment Accept on the control plane.
          </p>
        </li>

        <li>
          <p>
            The UE connects to the secondary gNB data plane and turns NR-DC on, the same as dynamic NR-DC. See{' '}
            <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>.
          </p>
        </li>
      </ol>

      <p>
        The QoS rule of the PDU Session Establishment Accept gives the flow for the secondary gNB (
        <code>u.nrdc.specifiedFlow</code>). In the data plane, when reading raw packets from the TUN device,
        every packet goes through a destination IP filter. If the packet matches the flow, it is sent to the
        secondary gNB; otherwise, it is sent to the master gNB by default.
      </p>

      <CodeBlock
        lang="go"
        code={`if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
    n, err := u.dcRanDataPlaneConn.Write(buffer)
} else {
    n, err := u.getRanDataPlaneConn().Write(buffer)
}`}
      />
    </>
  )
}
