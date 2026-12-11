import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Dynamic NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="dynamic-nr-dc">Dynamic NR-DC</h1>

      <Callout type="Note">
        <p>
          Dynamic NR-DC means the DC feature (two tunnels in one PDU Session) will be trigger{' '}
          <strong>after</strong> the initial PDU session establishment procedure.
        </p>
      </Callout>

      <H2 id="trigger">Trigger</H2>

      <p>
        Dynamic NR-DC is triggered from the console with the gNB API (see{' '}
        <A href="/doc-design-document/02-gnb/#api">gNB API</A>):
      </p>

      <ul>
        <li>
          Activation: <code>POST /api/gnb/ue/nrdc/target</code> with the Xn listen address of the secondary
          gNB as <code>xnDialIp</code> / <code>xnDialPort</code>. The console gets it from the secondary gNB's{' '}
          <code>GET /api/gnb/xn</code>, so no <code>xnDialIp</code> / <code>xnDialPort</code> is configured.
        </li>

        <li>
          Deactivation: <code>POST /api/gnb/ue/nrdc</code>. No target is needed.
        </li>
      </ul>

      <p>
        Any gNB with Xn enabled can be the secondary gNB: on activation the secondary gNB gives its RAN data
        plane address in the Xn reply, and the master gNB passes it to the UE in the{' '}
        <code>tunnel update</code> message.
      </p>

      <p>
        The master gNB binds the secondary gNB to the <code>RanUe</code> (<code>xnPeer</code>) on activation,
        so the modify confirm and the later deactivation reach the same secondary gNB. The binding is cleared
        after deactivation.
      </p>

      <H2 id="at-gnb">At gNB</H2>

      <p>
        If gNB get the signal to modify the UE's tunnel, it will interact with secondary gNB for retrieving
        the second tunnel's info, like <code>TEID</code>.
      </p>

      <ul>
        <li>
          <p>For master gNB:</p>

          <ol>
            <li>
              <p>
                Build the target <code>PDUSessionResourceModifyIndicationTransfer</code> message.
              </p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndicationTransfer, err := getPDUSessionResourceModifyIndicationTransfer(ranUe.GetDlTeid(), g.ranN3Ip, 1)`}
              />
            </li>

            <li>
              <p>
                Encapsulate into <code>PDUSessionResourceModifyIndication</code> NGAP message.
              </p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndication, err := getPDUSessionResourceModifyIndication(ranUe.GetAmfUeId(), ranUe.GetRanUeId(), constant.PDU_SESSION_ID, pduSessionModifyIndicationTransfer)`}
              />
            </li>

            <li>
              <p>Interact with secondary gNB.</p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndication, dcRanDataPlane, err = g.xnPduSessionResourceModifyIndication(xnPeer, ranUe.GetMobileIdentityIMSI(), pduSessionModifyIndication)`}
              />

              <p>
                This step will start communication with secondary gNB via Xn-interface. <code>xnPeer</code> is
                the secondary gNB bound to the UE. On activation, the reply also carries the secondary gNB's
                RAN data plane address (<code>dcRanDataPlane</code>), which is kept in the <code>RanUe</code>.
                An activation reply without it fails the procedure.
              </p>
            </li>

            <li>
              <p>Send the modify indication message to AMF for core network DC setup.</p>

              <CodeBlock lang="go" code={`n, err := g.n2Conn.Write(pduSessionModifyIndication)`} />
            </li>

            <li>
              <p>
                On activation, receive the confirm message and transmit it to secondary gNB (on deactivation,
                the confirm is not forwarded)
              </p>

              <CodeBlock
                lang="go"
                code={`_, err = g.xnPduSessionResourceModifyConfirm(g.resolveXnPeer(ranUe.GetXnPeer()), ranUe.GetMobileIdentityIMSI(), ngapRaw)`}
              />
            </li>

            <li>
              <p>Send tunnel update message to UE</p>

              <CodeBlock lang="go" code={`err := g.sendTunnelUpdate(ranUe, !ranUe.IsNrdcActivated())`} />

              <ul>
                <li>
                  Activation:{' '}
                  <code>{'tunnel update {"dcRanDataPlaneIp":"10.0.3.1","dcRanDataPlanePort":31414}'}</code>,
                  with the secondary gNB's RAN data plane address.
                </li>

                <li>
                  Deactivation: <code>tunnel update</code>, without payload.
                </li>
              </ul>

              <p>
                This message is just designed by free-ran-ue, not followed 3GPP. The purpose of the message is
                letting UE update the data plane configuration.
              </p>
            </li>
          </ol>
        </li>

        <li>
          <p>For secondary gNB:</p>

          <ol>
            <li>
              Receive the modify indication NGAP message and insert its tunnel's information. If an XnUe of
              the IMSI already exists, the indication is a deactivation: the XnUe is released and the message
              is returned unchanged.
            </li>

            <li>Receive the confirm NGAP message and update the uplink TEID.</li>
          </ol>

          <p>
            For more details implementation, please refer to:{' '}
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/gnb/xn.go">xn.go</A>
          </p>
        </li>
      </ul>

      <H2 id="at-ue">At UE</H2>

      <p>
        After master gNB finishing the modify procedure, it will send the <code>tunnel update</code> message
        to UE. Once UE received this message, it will update the data plane configuration (
        <code>updateDataPlane</code> in <code>ue/ue.go</code>). The UE does not configure the secondary gNB:
        the address comes from the message.
      </p>

      <ul>
        <li>
          <p>
            Modify from non-DC to DC (<code>tunnel update</code> with payload):
          </p>

          <ol>
            <li>
              <p>Parse the secondary gNB's RAN data plane address from the payload.</p>

              <CodeBlock
                lang="go"
                code={`var tunnelUpdate model.TunnelUpdate
err := json.Unmarshal([]byte(payload), &tunnelUpdate)
u.nrdc.dcRanDataPlane = dcRanDataPlane{ip: tunnelUpdate.DcRanDataPlaneIp, port: tunnelUpdate.DcRanDataPlanePort}`}
              />
            </li>

            <li>
              <p>
                Dial the secondary gNB's data plane over UDP, and send the initial packet so the secondary gNB
                can bind the UDP address to the XnUe. <code>dcLocalDataPlaneIp</code> of the UE configuration
                is the local address of this connection.
              </p>

              <CodeBlock
                lang="go"
                code={`conn, err := util.UdpDialWithOptionalLocalAddress(u.nrdc.dcRanDataPlane.ip, u.nrdc.dcRanDataPlane.port, u.nrdc.dcLocalDataPlaneIp)
u.dcRanDataPlaneConn = conn

_, err = u.dcRanDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))`}
              />
            </li>

            <li>
              <p>Start the data plane read for secondary gNB.</p>

              <CodeBlock
                lang="go"
                code={`if !u.ignoreSetupTunnel {
    go u.readFromRanDataPlane(conn)
}`}
              />
            </li>

            <li>
              <p>
                Set <code>u.nrdc.enable</code> to <code>true</code>.
              </p>
            </li>
          </ol>
        </li>

        <li>
          <p>
            Modify from DC to non-DC (<code>tunnel update</code> without payload):
          </p>

          <ol>
            <li>
              <p>Close the secondary gNB's data plane connection.</p>

              <CodeBlock lang="go" code={`u.dcRanDataPlaneConn.Close()`} />
            </li>

            <li>
              <p>
                Set <code>u.nrdc.enable</code> to <code>false</code>.
              </p>
            </li>
          </ol>
        </li>
      </ul>

      <p>
        A <code>tunnel update</code> that does not change the state (e.g. turning on while NR-DC is already
        on) is ignored.
      </p>

      <p>
        The data plane handler splits the uplink traffic based on the <code>u.nrdc.enable</code> flag: with
        NR-DC, a packet that matches the QoS rule of the PDU session (<code>u.nrdc.specifiedFlow</code>) goes
        to the secondary gNB, and the others go to the master gNB.
      </p>
    </>
  )
}
