import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = 'Xn Handover'

export default function Page() {
  return (
    <>
      <h1 id="xn-handover">Xn Handover</h1>

      <Callout type="Note">
        <p>
          Xn handover moves a single connection UE from the source gNB to the target gNB over the Xn
          interface. The target gNB switches the downlink path in the core network with the{' '}
          <strong>Path Switch Request</strong>, so the UE keeps its PDU session.
        </p>
      </Callout>

      <H2 id="trigger">Trigger</H2>

      <p>
        Xn handover is triggered from the console with the source gNB's API (see{' '}
        <A href="/doc-design-document/02-gnb/#api">gNB API</A>):
      </p>

      <CodeBlock
        lang="text"
        code={`POST /api/gnb/ue/handover/target
{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> is the Xn listen address of the target gNB. The
        console gets it from the target gNB's <code>GET /api/gnb/xn</code>, so any gNB with Xn enabled can be
        the target gNB, and no <code>xnDialIp</code> / <code>xnDialPort</code> is configured.
      </p>

      <p>The UE must be in single connection: a UE in NR-DC, or a UE on a static NR-DC gNB, is rejected.</p>

      <H2 id="procedure">Procedure</H2>

      <CodeBlock
        lang="text"
        code={` UE              source gNB                  target gNB                  AMF
  |                  |  HandoverRequest (Xn)     |                        |
  |                  |-------------------------->|  admit UE, allocate     |
  |                  |  HandoverRequestAck (Xn)  |  DL TEID                |
  |                  |<--------------------------|                        |
  |  handover command|                           |                        |
  |<-----------------|                           |                        |
  |  handover complete (control plane) + initial packet (data plane)       |
  |--------------------------------------------->|                        |
  |                  |                           |  PathSwitchRequest     |
  |                  |                           |----------------------->|
  |                  |                           |  PathSwitchRequestAck  |
  |                  |                           |<-----------------------|
  |                  |  UEContextReleaseCommand  |                        |
  |                  |<--------------------------|                        |
  |  release UE      |                           |                        |`}
      />

      <H3 id="at-source-gnb">At source gNB</H3>

      <p>
        <code>processUeHandoverOut</code> in <code>gnb/handover.go</code>:
      </p>

      <ol>
        <li>
          <p>
            Move the UE to handover state <code>preparing</code>, so a second handover or an NR-DC modify of
            the UE is rejected.
          </p>
        </li>

        <li>
          <p>
            Send the <code>HandoverRequest</code> to the target gNB with one Xn round trip. The{' '}
            <code>SourceToTargetTransparentContainer</code> carries:
          </p>

          <CodeBlock
            lang="go"
            code={`type handoverContainer struct {
    MobileIdentity5GS string \`json:"mobileIdentity5GS"\`

    SourceXnIp   string \`json:"sourceXnIp,omitempty"\`
    SourceXnPort int    \`json:"sourceXnPort,omitempty"\`
}`}
          />

          <p>
            <code>SourceXnIp</code> / <code>SourceXnPort</code> is the source gNB's <code>xnListenIp</code> /{' '}
            <code>xnListenPort</code>. The target gNB has no configured Xn peer, so it uses this address to
            reach the source gNB at the end of the handover.
          </p>
        </li>

        <li>
          <p>
            Parse the <code>HandoverRequestAcknowledge</code>. Its container is the{' '}
            <code>HandoverCommand</code> with the target gNB's RAN control plane and data plane addresses.
          </p>
        </li>

        <li>
          <p>
            Move the UE to state <code>handed out</code>, and send the handover command to the UE over N1:
          </p>

          <CodeBlock
            lang="text"
            code={`handover command {"ranControlPlaneIp":"10.0.2.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.2.1","ranDataPlanePort":31414}`}
          />
        </li>

        <li>
          <p>
            Wait for the <code>UEContextReleaseCommand</code> from the target gNB (up to{' '}
            <code>2 * HANDOVER_TIMEOUT</code>), then release the UE locally. Steps 4 and 5 are shared with{' '}
            <A href="/doc-design-document/07-n2-handover/">N2 handover</A> (<code>handOverUe</code>), which
            only differs in where the release comes from.
          </p>
        </li>
      </ol>

      <H3 id="at-target-gnb">At target gNB</H3>

      <ol>
        <li>
          <code>xnHandoverRequestProcessor</code>: admit the UE from the <code>HandoverRequest</code> (
          <code>newIncomingHandoverUe</code>, shared with N2 handover) (AMF UE NGAP ID, UL TEID, UE security
          capabilities, mobile identity), allocate a RAN UE NGAP ID and a DL TEID, and bind the source gNB's
          Xn address from the container to the <code>RanUe</code>. A request without <code>sourceXnPort</code>{' '}
          is rejected. An empty or unspecified (<code>0.0.0.0</code>) <code>sourceXnIp</code> falls back to
          the IP the Xn request came from.
        </li>

        <li>
          Keep the UE as pending, and reply the <code>HandoverRequestAcknowledge</code> with the DL TEID and
          the <code>HandoverCommand</code>. A pending UE that does not arrive within{' '}
          <code>HANDOVER_TIMEOUT</code> is released.
        </li>

        <li>
          <code>handleHandoverInConnection</code>: the UE connects to the RAN control plane with{' '}
          <code>{'handover complete <imsi>'}</code>, and the pending UE becomes a served UE.
        </li>

        <li>
          <code>processPathSwitch</code>: send the <code>PathSwitchRequest</code> with the new DL TEID to the
          AMF, and wait for the <code>PathSwitchRequestAcknowledge</code> (up to <code>HANDOVER_TIMEOUT</code>
          ).
        </li>

        <li>
          Send the <code>UEContextReleaseCommand</code> to the source gNB at the bound Xn address, with the
          cause of success or failure, then clear the binding.
        </li>
      </ol>

      <H2 id="at-ue">At UE</H2>

      <p>
        <code>handleHandoverCommand</code> in <code>ue/ue.go</code>:
      </p>

      <ol>
        <li>Ignore the command when NR-DC is enabled.</li>

        <li>
          Dial the target gNB's RAN control plane and send <code>{'handover complete <imsi>'}</code>.
        </li>

        <li>Dial the target gNB's RAN data plane and send the initial packet.</li>

        <li>
          Switch to the new connections and close the ones to the source gNB. The TUN device and the PDU
          session are kept.
        </li>
      </ol>
    </>
  )
}
