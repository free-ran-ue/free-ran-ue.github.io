import { A, Callout, CodeBlock, H2, H3, Img, Table } from '@/components/doc'
import img0 from '@/assets/images/free-ran.png'

export const title = 'gNB (RAN)'

export default function Page() {
  return (
    <>
      <h1 id="gnb-ran">gNB (RAN)</h1>

      <Callout type="Note">
        <p>
          The gNB (gNodeB) is a 5G base station that handles message transfer between the core network and
          User Equipment (UE). It serves as the radio access network node in 5G networks.
        </p>
      </Callout>

      <H2 id="architecture-overview">Architecture Overview</H2>

      <p>
        <Img src={img0} alt="free-ran" />
      </p>

      <H2 id="basic-connections">Basic Connections</H2>

      <H3 id="connections">Connections</H3>

      <p>The gNB (RAN) establishes four fundamental connections:</p>

      <ul>
        <li>
          <p>
            <strong>To Core Network:</strong>
          </p>

          <ul>
            <li>
              <strong>Control Plane</strong>: NGAP (Next Generation Application Protocol) with AMF (Access and
              Mobility Management Function)
            </li>

            <li>
              <strong>Data Plane</strong>: GTP-U (GPRS Tunneling Protocol - User Plane) with UPF (User Plane
              Function)
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>To UE (User Equipment):</strong>
          </p>

          <ul>
            <li>
              <strong>Control Plane</strong>: NAS (Non-Access Stratum) signaling with UE
            </li>

            <li>
              <strong>Data Plane</strong>: Raw packet transmission with UE over the radio interface
            </li>
          </ul>
        </li>
      </ul>

      <H3 id="procedures">Procedures</H3>

      <ol>
        <li>
          <p>
            <strong>NG Setup with AMF</strong> (port: <code>38412</code>)
          </p>

          <ul>
            <li>
              The gNB establishes a connection with the AMF to set up basic operational parameters and
              register itself with the core network.
            </li>

            <li>
              This procedure includes exchanging supported features, served PLMNs (Public Land Mobile
              Networks), and TAC (Tracking Area Code) information.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>GTP Tunnel Establishment with UPF</strong> (port: <code>2152</code>)
          </p>

          <ul>
            <li>The gNB establishes GTP-U tunnels with the UPF for user data forwarding.</li>

            <li>
              These tunnels are identified by TEID (Tunnel Endpoint Identifier) values for proper packet
              routing.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>UE Connection Management</strong>
          </p>

          <p>Upon receiving a new UE control plane connection, the gNB initiates the following procedures:</p>

          <ul>
            <li>
              <strong>UE Registration</strong>: Authenticates and registers the UE with the network
            </li>

            <li>
              <strong>PDU Session Establishment</strong>: Creates data sessions for the UE's communication
              needs
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>N2 Handover with AMF</strong>
          </p>

          <ul>
            <li>
              The gNB hands a UE over to another gNB through the AMF with <code>HandoverRequired</code> /{' '}
              <code>HandoverCommand</code> as the source gNB, and admits a UE with{' '}
              <code>HandoverRequest</code> / <code>HandoverRequestAcknowledge</code> /{' '}
              <code>HandoverNotify</code> as the target gNB. See{' '}
              <A href="/doc-design-document/07-n2-handover/">N2 Handover</A>.
            </li>
          </ul>
        </li>
      </ol>

      <H2 id="xn-interface">Xn Interface</H2>

      <p>
        The Xn interface carries the gNB-to-gNB procedures of NR-DC and Xn handover. Each gNB listens on the
        Xn address of its YAML configuration:
      </p>

      <CodeBlock
        lang="yaml"
        code={`xnInterface:
  enable: true
  xnListenIp: "10.0.1.2" # Xn address of this gNB, which other gNBs dial
  xnListenPort: 31415
  xnDialIp: "10.0.1.3"   # only for static NR-DC: the secondary gNB
  xnDialPort: 31415`}
      />

      <ul>
        <li>
          <code>xnListenIp</code> / <code>xnListenPort</code> is required when Xn is enabled. It should be
          reachable from the other gNBs (not <code>0.0.0.0</code>), because the console hands it out as the Xn
          dial target.
        </li>

        <li>
          <code>xnDialIp</code> / <code>xnDialPort</code> is only required and used when{' '}
          <code>staticNrdc</code> is <code>true</code>. Static NR-DC is set up during PDU session
          establishment without any trigger, so the master gNB dials the secondary gNB from the configuration.
        </li>

        <li>
          Dynamic NR-DC and Xn handover never use <code>xnDialIp</code> / <code>xnDialPort</code>. The target
          gNB is carried by the API trigger (see <A href="#api">API</A>).
        </li>
      </ul>

      <H3 id="transport">Transport</H3>

      <p>
        Every Xn procedure is one TCP round trip: the initiating gNB dials the peer, sends one{' '}
        <code>XnPdu</code>, waits up to 5 seconds for one <code>XnPdu</code> reply, and closes the connection
        (<code>xnRoundTrip</code> in <code>gnb/xn.go</code>).
      </p>

      <CodeBlock
        lang="go"
        code={`type XnPdu struct {
    ImsiLength uint16 // big-endian length of Imsi
    Imsi       string
    Data       []byte // NGAP message, or the procedure-specific reply
}`}
      />

      <H3 id="procedures_1">Procedures</H3>

      <p>
        The listener dispatches on the NGAP message type in <code>Data</code> (
        <code>xnInterfaceProcessor</code> in <code>gnb/xn.go</code>):
      </p>

      <Table>
        <thead>
          <tr>
            <th>NGAP message</th>
            <th>Procedure</th>
            <th>Receiver</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>PDUSessionResourceSetupRequest</code>
            </td>
            <td>Static NR-DC setup</td>
            <td>secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>PDUSessionResourceModifyIndication</code>
            </td>
            <td>Dynamic NR-DC activation / deactivation</td>
            <td>secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>PDUSessionResourceModifyConfirm</code>
            </td>
            <td>Dynamic NR-DC activation: update the UL TEID of the XnUe</td>
            <td>secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>HandoverRequest</code>
            </td>
            <td>Xn handover preparation</td>
            <td>target gNB</td>
          </tr>

          <tr>
            <td>
              <code>UEContextReleaseCommand</code>
            </td>
            <td>Xn handover completion: release the UE at the source</td>
            <td>source gNB</td>
          </tr>
        </tbody>
      </Table>

      <p>
        For the two NR-DC setup requests (<code>PDUSessionResourceSetupRequest</code> and{' '}
        <code>PDUSessionResourceModifyIndication</code>), the secondary gNB replies a JSON envelope instead of
        a bare payload:
      </p>

      <CodeBlock
        lang="go"
        code={`type xnDcResponse struct {
    Data             []byte \`json:"data"\`                       // the procedure payload
    RanDataPlaneIp   string \`json:"ranDataPlaneIp,omitempty"\`   // the secondary gNB's RAN data plane,
    RanDataPlanePort int    \`json:"ranDataPlanePort,omitempty"\` // only when it accepts the UE
}`}
      />

      <p>
        The master gNB keeps the RAN data plane address in the <code>RanUe</code> (<code>dcRanDataPlane</code>
        ) and sends it to the UE in the <code>tunnel update</code> message, so the UE does not configure the
        secondary gNB.
      </p>

      <H3 id="xn-peer-of-a-ue">Xn peer of a UE</H3>

      <p>
        A procedure that takes several Xn round trips must reach the same peer every time, so the peer is
        bound to the <code>RanUe</code> (<code>xnPeer</code>):
      </p>

      <ul>
        <li>
          Dynamic NR-DC: the secondary gNB from the activation trigger is bound to the UE. The modify confirm
          and the later deactivation go to it, and it is cleared after deactivation. Once the secondary gNB
          has accepted the modify indication, the binding is kept even if the procedure fails later, because
          the secondary gNB holds an XnUe for the UE.
        </li>

        <li>
          Xn handover (target gNB): the source gNB advertises its Xn address in the handover request container
          (<code>sourceXnIp</code> / <code>sourceXnPort</code>). The target gNB binds it to the incoming UE to
          send the <code>UEContextReleaseCommand</code> back, and clears it when the handover finishes.
        </li>

        <li>
          Static NR-DC: at PDU session establishment no peer is bound, the configuration <code>xnDialIp</code>{' '}
          / <code>xnDialPort</code> is used. After NR-DC is turned off, turning it on again with{' '}
          <code>/api/gnb/ue/nrdc/target</code> binds the selected gNB, the same as dynamic NR-DC.
        </li>
      </ul>

      <H2 id="ue-types">UE types</H2>

      <ul>
        <li>
          <p>RanUe</p>

          <ul>
            <li>
              <p>Structure</p>

              <CodeBlock
                lang="go"
                code={`type RanUe struct {
    amfUeNgapId int64
    ranUeNgapId int64

    mobileIdentity5GS *ie.MobileId5GS

    ulTeid []byte
    dlTeid []byte

    n1Conn           net.Conn
    dataPlaneAddress *net.UDPAddr

    nrdcIndicator bool

    ueSecurityCapabilities *ngapIe.UESecurityCapabilities

    handoverState HandoverState

    // Xn peer bound by an API trigger: the NRDC secondary gNB, or the source gNB of an incoming handover
    xnPeer *xnPeer

    // RAN data plane address of the NRDC secondary gNB, sent to the UE in the tunnel update message
    dcRanDataPlane *model.TunnelUpdate

    // result of an N2 handover preparation at the source gNB: the HANDOVER COMMAND, or the failure
    handoverCommandChan chan handoverCommandResult

    // the incoming handover is prepared over N2, so the target gNB ends it with HANDOVER NOTIFY
    n2Handover bool

    // ... completion channels and mutexes
}`}
              />
            </li>

            <li>
              <p>Function</p>

              <p>RanUE is used to record all infomation about the UE controlled be gNB.</p>
            </li>
          </ul>
        </li>

        <li>
          <p>XnUE</p>

          <ul>
            <li>
              <p>Struct</p>

              <CodeBlock
                lang="go"
                code={`type XnUe struct {
    imsi string

    ulTeid []byte
    dlTeid []byte

    dataPlaneAddress *net.UDPAddr
}`}
              />
            </li>

            <li>
              <p>Function</p>

              <p>
                XnUE is used to record the infomation about the UE offload from master gNB. XnUE will only
                handle <strong>data plane</strong> message for forwarding the packets between core network and
                UE.
              </p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="api">API</H2>

      <p>
        The gNB serves an HTTP API for the console at <code>api.ip</code> / <code>api.port</code> of its
        configuration, under the prefix <code>/api/gnb</code>. The routes are defined in{' '}
        <code>initApiRoutes</code> of <code>gnb/gnb.go</code>. All bodies are JSON, and every response has a{' '}
        <code>message</code> field.
      </p>

      <Table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Path</th>
            <th>Purpose</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>GET</code>
            </td>
            <td>
              <code>/api/gnb/info</code>
            </td>
            <td>gNB information, RAN UEs, XnUEs and Xn interface</td>
          </tr>

          <tr>
            <td>
              <code>GET</code>
            </td>
            <td>
              <code>/api/gnb/xn</code>
            </td>
            <td>Xn listen address of the gNB</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/nrdc</code>
            </td>
            <td>Toggle NR-DC of a UE without a target</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/nrdc/target</code>
            </td>
            <td>Toggle NR-DC of a UE with the secondary gNB as target</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/handover/target</code>
            </td>
            <td>Xn handover of a UE to the target gNB</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/handover/n2</code>
            </td>
            <td>N2 handover of a UE to the target gNB, through the AMF</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="get-apignbinfo">
        <code>GET /api/gnb/info</code>
      </H3>

      <p>Returns the gNB information:</p>

      <CodeBlock
        lang="json"
        code={`{
    "message": "Get gNB info successful",
    "gnbInfo": {
        "gnbId": "000314",
        "gnbName": "gNB-master",
        "plmnId": "20893",
        "tac": "000001",
        "snssai": { "sst": "1", "sd": "010203" },
        "ranUeList": [ { "imsi": "imsi-208930000000001", "nrdcIndicator": false } ],
        "xnUeList": [],
        "xnInterface": {
            "enable": true,
            "listenIp": "10.0.1.2", "listenPort": 31415,
            "dialIp": "", "dialPort": 0
        }
    }
}`}
      />

      <p>
        <code>dialIp</code> / <code>dialPort</code> is the configuration <code>xnDialIp</code> /{' '}
        <code>xnDialPort</code>, empty when not configured. Only a static NR-DC gNB uses it.
      </p>

      <p>
        <code>tac</code> is the TAC the gNB sent in its NG setup. Together with <code>gnbId</code> it
        identifies the gNB as the target of an N2 handover.
      </p>

      <H3 id="get-apignbxn">
        <code>GET /api/gnb/xn</code>
      </H3>

      <p>Returns the Xn listen address, which another gNB uses as its Xn dial target:</p>

      <CodeBlock
        lang="json"
        code={`{
    "message": "Get gNB Xn interface successful",
    "xnInterface": { "enable": true, "listenIp": "10.0.1.3", "listenPort": 31415 }
}`}
      />

      <H3 id="post-apignbuenrdc">
        <code>POST /api/gnb/ue/nrdc</code>
      </H3>

      <p>Request:</p>

      <CodeBlock lang="json" code={`{ "imsi": "imsi-208930000000001" }`} />

      <p>Toggles NR-DC of the UE without a target:</p>

      <ul>
        <li>NR-DC on: deactivate. The master gNB releases the secondary gNB bound to the UE.</li>

        <li>
          NR-DC off: only allowed on a static NR-DC gNB, which uses its configuration Xn peer. A dynamic NR-DC
          gNB rejects it with <code>400</code>, use <code>/api/gnb/ue/nrdc/target</code> instead.
        </li>
      </ul>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Meaning</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>NR-DC toggled</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>Invalid body, or activation without a target on a dynamic NR-DC gNB</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>Another NR-DC modify of the UE is in progress</td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>UE not found</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE is in handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Modify procedure failed</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuenrdctarget">
        <code>POST /api/gnb/ue/nrdc/target</code>
      </H3>

      <p>Request:</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> is the Xn listen address of the secondary gNB (from
        its <code>/api/gnb/xn</code>).
      </p>

      <ul>
        <li>NR-DC off: activate with this secondary gNB, and bind it to the UE.</li>

        <li>NR-DC on: deactivate. The target must be the secondary gNB bound to the UE.</li>
      </ul>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Meaning</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>NR-DC toggled</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>Invalid body or Xn dial target</td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>UE not found</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>
              UE is in handover, another NR-DC modify of the UE is in progress, or deactivation targets
              another gNB than the bound secondary gNB
            </td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Modify procedure failed</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuehandovertarget">
        <code>POST /api/gnb/ue/handover/target</code>
      </H3>

      <p>Request:</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> is the Xn listen address of the target gNB (from its{' '}
        <code>/api/gnb/xn</code>). The UE must be in single connection, this gNB must not be a static NR-DC
        gNB, and Xn must be enabled on this gNB.
      </p>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Meaning</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>Handover finished, the UE is released at this gNB</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>
              Invalid body or Xn dial target, Xn disabled, the UE is in NR-DC, or this gNB is a static NR-DC
              gNB
            </td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>UE not found</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE is already in a handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Handover failed</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuehandovern2">
        <code>POST /api/gnb/ue/handover/n2</code>
      </H3>

      <p>Request:</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }`}
      />

      <p>
        <code>targetGnbId</code> (3 or 4 bytes of hex) and <code>targetTac</code> (3 bytes of hex) identify
        the target gNB, as it sent them in its NG setup (from its <code>/api/gnb/info</code>). The handover
        goes through the AMF, so Xn does not need to be enabled. The UE must be in single connection, and this
        gNB must not be a static NR-DC gNB. Whether the target gNB is served by the same AMF or another AMF is
        decided by the core network.
      </p>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Meaning</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>Handover finished, the UE is released at this gNB</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>
              Invalid body, invalid target gNB ID or TAC, the target gNB is this gNB, the UE is in NR-DC, or
              this gNB is a static NR-DC gNB
            </td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>UE not found</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE is already in a handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>
              Handover failed, e.g. handover preparation failure from the AMF or no handover command within{' '}
              <code>HANDOVER_TIMEOUT</code>
            </td>
          </tr>
        </tbody>
      </Table>

      <H3 id="console-relay">Console relay</H3>

      <p>
        The console does not talk to the Xn interface. Its API (prefix <code>/api/console</code>, JWT
        protected, see <code>console/openapi.yaml</code>) relays to the gNB API above, with the gNB API
        address (<code>ip</code> / <code>port</code>) in each request:
      </p>

      <Table>
        <thead>
          <tr>
            <th>Console API</th>
            <th>gNB API</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>POST /api/console/gnb/info</code>
            </td>
            <td>
              <code>GET /api/gnb/info</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/xn</code>
            </td>
            <td>
              <code>GET /api/gnb/xn</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/nrdc</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/nrdc</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/nrdc/target</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/nrdc/target</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/handover/target</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/handover/target</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/handover/n2</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/handover/n2</code>
            </td>
          </tr>
        </tbody>
      </Table>

      <p>
        For dynamic NR-DC and Xn handover, the frontend first gets the target gNB's Xn address with{' '}
        <code>/api/console/gnb/xn</code>, then passes it as <code>xnDialIp</code> / <code>xnDialPort</code> to
        the source gNB. For N2 handover, the frontend passes the target gNB's <code>gnbId</code> /{' '}
        <code>tac</code> from its gNB information as <code>targetGnbId</code> / <code>targetTac</code>.
      </p>

      <H2 id="gtp-forwarding">GTP Forwarding</H2>

      <p>
        The gNB implements GTP-U forwarding to handle user plane data between the UE and the core network.
        This includes:
      </p>

      <ul>
        <li>Encapsulation and decapsulation of user packets</li>

        <li>TEID-based routing</li>
      </ul>

      <p>
        For more detailed information about GTP-U implementation, please refer to:{' '}
        <A href="/doc-design-document/01-userspace-gtp-u/">Userspace GTP-U</A>
      </p>
    </>
  )
}
