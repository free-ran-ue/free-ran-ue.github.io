import { A, Callout, H2, H3, Img, Table } from '@/components/doc'
import img0 from '@/assets/images/free-ue.png'

export const title = 'UE'

export default function Page() {
  return (
    <>
      <h1 id="ue">UE</h1>

      <Callout type="Note">
        <p>UE acts as a terminal device, like a mobile phone or an IoT device.</p>
      </Callout>

      <H2 id="architecture-overview">Architecture Overview</H2>

      <p>
        <Img src={img0} alt="free-ue" />
      </p>

      <H2 id="basic-connections">Basic Connections</H2>

      <H3 id="connections">Connections</H3>

      <p>There will be two connections from UE to gNB:</p>

      <ul>
        <li>
          <strong>Control Plane</strong> (TCP, <code>ranControlPlaneIp</code> /{' '}
          <code>ranControlPlanePort</code>): carries the NAS messages for registration, authentication,
          session management and deregistration, and the free-ran-ue messages from the gNB (see{' '}
          <A href="#messages-from-gnb">Messages from gNB</A>).
        </li>

        <li>
          <strong>Data Plane</strong> (UDP, <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>):
          carries the raw IP packets of the PDU session. The first packet is{' '}
          <code>{'initial packet imsi-<SUPI>'}</code>, so the gNB can bind the UDP address to the UE.
        </li>
      </ul>

      <p>
        With NR-DC on, the UE has one more data plane connection to the secondary gNB. Its address comes from
        the master gNB in the <code>tunnel update</code> message; the configuration only has the optional
        local IP of this connection (<code>nrdc.dcLocalDataPlaneIp</code>).
      </p>

      <H3 id="procedures">Procedures</H3>

      <p>
        <code>Start</code> in <code>ue/ue.go</code>:
      </p>

      <ol>
        <li>Connect to the gNB control plane.</li>

        <li>
          UE Registration: the first message to the gNB is the NAS Registration Request. The UE goes through
          authentication and security mode, then completes the registration.
        </li>

        <li>
          PDU Session Establishment: the UE gets its IP address and the QoS rule from the PDU Session
          Establishment Accept.
        </li>

        <li>
          Connect to the gNB data plane, and send the initial packet. The secondary gNB data plane is only
          connected later, when the master gNB sends <code>{'tunnel update {...}'}</code>.
        </li>

        <li>
          Bring up the TUN device (<code>ueTunnelDevice</code>) with the UE IP. It is skipped when{' '}
          <code>ignoreSetupTunnel</code> is <code>true</code>.
        </li>

        <li>Start waiting for gNB messages on the control plane, and start the data plane handler.</li>
      </ol>

      <p>
        <code>Stop</code> deregisters the UE, brings down the TUN device and closes the connections.
      </p>

      <H2 id="messages-from-gnb">Messages from gNB</H2>

      <p>
        Besides NAS, the gNB sends free-ran-ue messages to the UE on the control plane. They are designed by
        free-ran-ue, not by 3GPP (<code>waitForRanMessage</code> in <code>ue/ue.go</code>):
      </p>

      <Table>
        <thead>
          <tr>
            <th>Message</th>
            <th>Usage</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>{'tunnel update {...}'}</code>
            </td>
            <td>
              NR-DC is turned on. The JSON is the secondary gNB's RAN data plane address, and the UE connects
              to it, see <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>.
            </td>
          </tr>

          <tr>
            <td>
              <code>tunnel update</code>
            </td>
            <td>NR-DC is turned off. The UE disconnects from the secondary gNB data plane.</td>
          </tr>

          <tr>
            <td>
              <code>{'handover command {...}'}</code>
            </td>
            <td>
              Xn or N2 handover. The JSON is the target gNB's RAN control plane and data plane addresses, see{' '}
              <A href="/doc-design-document/06-xn-handover/#at-ue">Xn Handover</A> and{' '}
              <A href="/doc-design-document/07-n2-handover/#at-ue">N2 Handover</A>.
            </td>
          </tr>
        </tbody>
      </Table>

      <H2 id="nr-dc">NR-DC</H2>

      <p>
        With NR-DC enabled, the uplink packets are split by destination IP: a packet that matches the QoS rule
        of the PDU session (e.g. <code>1.1.1.1/32</code>) goes to the secondary gNB, and the others go to the
        master gNB. The downlink packets from both gNBs are written to the same TUN device.
      </p>

      <p>
        The UE always starts in single connection, and the same UE configuration works for both cases. The
        master gNB decides:
      </p>

      <ul>
        <li>
          Static NR-DC: the master gNB sends <code>{'tunnel update {...}'}</code> right after the UE connects
          to its data plane. See <A href="/doc-design-document/04-static-nr-dc/#at-ue">Static NR-DC</A>.
        </li>

        <li>
          Dynamic NR-DC: the master gNB sends <code>{'tunnel update {...}'}</code> /{' '}
          <code>tunnel update</code> when DC is turned on / off from the console. See{' '}
          <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>.
        </li>
      </ul>

      <H2 id="gtp-u">GTP-U</H2>

      <p>
        In <code>free-ran-ue</code>, UE will not engage in any GTP procedures. All GTP procedures are handled
        at the gNB.
      </p>

      <p>
        For more detailed information about GTP-U implementation, please refer to:{' '}
        <A href="/doc-design-document/01-userspace-gtp-u/">Userspace GTP-U</A>
      </p>
    </>
  )
}
