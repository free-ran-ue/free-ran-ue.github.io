import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = 'N2 Handover'

export default function Page() {
  return (
    <>
      <h1 id="n2-handover">N2 Handover</h1>

      <Callout type="Note">
        <p>
          N2 handover moves a single connection UE from the source gNB to the target gNB through the AMF (TS
          23.502 4.9.1.3, TS 38.413 8.4). The gNBs do not talk to each other: the AMF prepares the target gNB,
          and the target gNB notifies the AMF when the UE arrives. The UE keeps its PDU session.
        </p>
      </Callout>

      <H2 id="trigger">Trigger</H2>

      <p>
        N2 handover is triggered from the console with the source gNB's API (see{' '}
        <A href="/doc-design-document/02-gnb/#post-apignbuehandovern2">gNB API</A>):
      </p>

      <CodeBlock
        lang="text"
        code={`POST /api/gnb/ue/handover/n2
{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }`}
      />

      <p>
        <code>targetGnbId</code> / <code>targetTac</code> identify the target gNB to the AMF, so they must be
        the gNB ID and TAC the target gNB sent in its NG setup. The console takes them from the target gNB's{' '}
        <code>GET /api/gnb/info</code>.
      </p>

      <p>
        The UE must be in single connection: a UE in NR-DC, or a UE on a static NR-DC gNB, is rejected. Xn
        does not need to be enabled.
      </p>

      <H3 id="xn-or-n2">Xn or N2</H3>

      <p>
        The gNB does not decide between Xn and N2 handover, the trigger does: the console has an{' '}
        <code>Xn</code> and an <code>N2</code> button, and the gNB has one API for each. In the same
        environment both can be used, e.g. <code>config/gnb-ho-1.yaml</code> and{' '}
        <code>config/gnb-ho-2.yaml</code>.
      </p>

      <p>
        The gNB also does not know whether the target gNB is served by the same AMF. The{' '}
        <code>HandoverRequired</code> only carries the target gNB ID and TAI, and the AMF finds the target
        gNB:
      </p>

      <ul>
        <li>Intra-AMF: the target gNB has an NG association with the same AMF.</li>

        <li>
          Inter-AMF: the target gNB is served by another AMF. The source AMF relays the handover to the target
          AMF with <code>Namf_Communication_CreateUEContext</code>. The RAN side messages are the same, only
          the core network differs.
        </li>
      </ul>

      <H2 id="procedure">Procedure</H2>

      <CodeBlock
        lang="text"
        code={` UE            source gNB                    AMF                     target gNB
  |                |  HandoverRequired          |                          |
  |                |  (target gNB ID + TAI)     |                          |
  |                |--------------------------->|  HandoverRequest         |
  |                |                            |------------------------->|  admit UE, allocate
  |                |                            |  HandoverRequestAck      |  RAN UE NGAP ID, DL TEID
  |                |  HandoverCommand           |<-------------------------|
  |                |<---------------------------|                          |
  | handover command                            |                          |
  |<---------------|                            |                          |
  |  handover complete (control plane) + initial packet (data plane)       |
  |------------------------------------------------------------------------>|
  |                |                            |  HandoverNotify          |
  |                |  UEContextReleaseCommand   |<-------------------------|
  |                |<---------------------------|                          |
  |                |  UEContextReleaseComplete  |                          |
  |  release UE    |--------------------------->|                          |`}
      />

      <p>
        Between the AMF and the SMF, the <code>HandoverRequiredTransfer</code> and the{' '}
        <code>HandoverRequestAcknowledgeTransfer</code> update the PDU session, and after{' '}
        <code>HandoverNotify</code> the SMF switches the downlink path to the target gNB's DL TEID.
      </p>

      <H3 id="transparent-containers">Transparent containers</H3>

      <p>
        The AMF passes the transparent containers as they are, so free-ran-ue uses them to carry its own JSON,
        the same as <A href="/doc-design-document/06-xn-handover/">Xn handover</A>:
      </p>

      <ul>
        <li>
          <p>
            <code>SourceToTargetTransparentContainer</code> (source → target gNB): the UE's mobile identity,
            so the target gNB knows which UE is coming.
          </p>

          <CodeBlock
            lang="go"
            code={`type handoverContainer struct {
    MobileIdentity5GS string \`json:"mobileIdentity5GS"\`

    // only set by Xn handover
    SourceXnIp   string \`json:"sourceXnIp,omitempty"\`
    SourceXnPort int    \`json:"sourceXnPort,omitempty"\`
}`}
          />
        </li>

        <li>
          <p>
            <code>TargetToSourceTransparentContainer</code> (target → source gNB): the{' '}
            <code>HandoverCommand</code> with the target gNB's RAN control plane and data plane addresses,
            which the source gNB sends to the UE.
          </p>
        </li>
      </ul>

      <H3 id="at-source-gnb">At source gNB</H3>

      <p>
        <code>processUeN2HandoverOut</code> in <code>gnb/n2Handover.go</code>:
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
            Send the <code>HandoverRequired</code> to the AMF:
          </p>

          <ul>
            <li>
              <code>TargetID</code>: <code>TargetRANNodeID</code> with the target gNB ID and the selected TAI
              (this gNB's PLMN and the target TAC).
            </li>

            <li>
              <code>PDUSessionResourceListHORqd</code>: the PDU session with an empty{' '}
              <code>HandoverRequiredTransfer</code>. The target gNB does not take downlink data forwarding.
            </li>

            <li>
              <code>SourceToTargetTransparentContainer</code>: the mobile identity of the UE.
            </li>
          </ul>
        </li>

        <li>
          <p>
            Wait for the result from the AMF on the UE's <code>handoverCommandChan</code> (up to{' '}
            <code>HANDOVER_TIMEOUT</code>):
          </p>

          <ul>
            <li>
              <code>HandoverCommand</code>: parse the target gNB's addresses from the{' '}
              <code>TargetToSourceTransparentContainer</code>.
            </li>

            <li>
              <code>HandoverPreparationFailure</code>: the handover fails, and the UE stays at this gNB.
            </li>

            <li>
              Timeout: send <code>HandoverCancel</code> to the AMF, and the UE stays at this gNB. For example,
              an AMF that cannot find the target gNB may not answer at all.
            </li>
          </ul>

          <p>
            The NGAP dispatcher delivers the result only to a UE in state <code>preparing</code> (
            <code>findPreparingRanUe</code>).
          </p>
        </li>

        <li>
          <p>
            Move the UE to state <code>handed out</code>, and send the handover command to the UE over N1:
          </p>

          <CodeBlock
            lang="text"
            code={`handover command {"ranControlPlaneIp":"10.0.3.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.3.1","ranDataPlanePort":31414}`}
          />
        </li>

        <li>
          <p>
            Wait for the <code>UEContextReleaseCommand</code> from the AMF (up to{' '}
            <code>2 * HANDOVER_TIMEOUT</code>). The NGAP dispatcher replies{' '}
            <code>UEContextReleaseComplete</code>, and passes the cause to the handover:{' '}
            <code>successful-handover</code> finishes it. Then the UE is released locally.
          </p>
        </li>
      </ol>

      <p>
        Steps 4 and 5 are shared with Xn handover (<code>handOverUe</code> in <code>gnb/handover.go</code>),
        which waits for the release from the target gNB instead.
      </p>

      <p>
        A UE in state <code>handed out</code> is kept in the RAN UE list after its N1 connection is closed, so
        the <code>UEContextReleaseCommand</code> that comes after the UE has moved can still find it. The
        handover releases it at the end.
      </p>

      <H3 id="at-target-gnb">At target gNB</H3>

      <ol>
        <li>
          <p>
            <code>handoverRequestProcessor</code> in <code>gnb/n2Handover.go</code>: admit the UE from the{' '}
            <code>HandoverRequest</code> (<code>newIncomingHandoverUe</code>, shared with Xn handover):
          </p>

          <ul>
            <li>
              AMF UE NGAP ID, UE security capabilities, and the UL TEID from the{' '}
              <code>HandoverRequestTransfer</code>.
            </li>

            <li>
              The UE is identified by the mobile identity in the{' '}
              <code>SourceToTargetTransparentContainer</code>. A UE already served by this gNB or with a
              pending handover is rejected.
            </li>

            <li>Allocate a RAN UE NGAP ID and a DL TEID, and mark the UE as an N2 handover.</li>
          </ul>
        </li>

        <li>
          <p>
            Keep the UE as pending, and reply the <code>HandoverRequestAcknowledge</code> with the DL TEID in
            the <code>HandoverRequestAcknowledgeTransfer</code> and the <code>HandoverCommand</code> in the{' '}
            <code>TargetToSourceTransparentContainer</code>. If the UE cannot be admitted, reply{' '}
            <code>HandoverFailure</code>. A pending UE that does not arrive within{' '}
            <code>HANDOVER_TIMEOUT</code> is released.
          </p>
        </li>

        <li>
          <p>
            <code>handleHandoverInConnection</code>: the UE connects to the RAN control plane with{' '}
            <code>{'handover complete <imsi>'}</code>, and the pending UE becomes a served UE.
          </p>
        </li>

        <li>
          <p>
            <code>processN2HandoverNotify</code>: send the <code>HandoverNotify</code> with the user location
            of this gNB to the AMF. The handover is finished at the target gNB, and the UE is served as usual.
          </p>
        </li>
      </ol>

      <H2 id="at-ue">At UE</H2>

      <p>
        The UE does the same as in <A href="/doc-design-document/06-xn-handover/#at-ue">Xn handover</A>: it
        does not know whether the handover goes over Xn or N2.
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

      <H2 id="logs">Logs</H2>

      <p>
        Handover from gNB-ho-1 (<code>000314</code>) to gNB-ho-2 (<code>314314</code>):
      </p>

      <ul>
        <li>
          <p>Source gNB:</p>

          <CodeBlock
            lang="text"
            code={`[INFO][GNB][NGAP] Processing UE imsi-208930000000001 N2 handover (source) to gNB 314314
[INFO][GNB][NGAP] Sent handover required of UE imsi-208930000000001 to AMF
[INFO][GNB][NGAP] Received handover command of UE imsi-208930000000001 from AMF
[INFO][GNB][NGAP] AMF accepted N2 handover of UE imsi-208930000000001, target control plane 10.0.3.1:31413, data plane 10.0.3.1:31414
[INFO][GNB][RAN] Sent handover command to UE imsi-208930000000001
[INFO][GNB][RAN] UE imsi-208930000000001 left by handover
[INFO][GNB][NGAP] UE imsi-208930000000001 handed over to target gNB over N2, local context released`}
          />
        </li>

        <li>
          <p>Target gNB:</p>

          <CodeBlock
            lang="text"
            code={`[INFO][GNB][NGAP] Accepted N2 handover request of UE imsi-208930000000001, RAN UE NGAP ID 1, DL TEID 00000001
[INFO][GNB][RAN] UE imsi-208930000000001 arrived by handover from 10.0.3.2:60450
[INFO][GNB][NGAP] Processing UE imsi-208930000000001 arrival by handover
[INFO][GNB][NGAP] Sent handover notify of UE imsi-208930000000001 to AMF, handover finished`}
          />
        </li>
      </ul>

      <H2 id="limitations">Limitations</H2>

      <ul>
        <li>
          No downlink data forwarding and no RAN status transfer: the SMF logs{' '}
          <code>DL Forwarding Info not provision</code> and uses no forwarding tunnel.
        </li>

        <li>One PDU session per UE, the same as the rest of free-ran-ue.</li>

        <li>
          The UE does not send a Mobility Registration Update after the handover. An intra-AMF handover does
          not need it. An inter-AMF handover may need it, depending on the core network.
        </li>

        <li>
          Inter-AMF handover needs a core network that supports it. The open-source free5GC AMF supports
          intra-AMF N2 handover only.
        </li>
      </ul>
    </>
  )
}
