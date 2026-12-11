import { A, CodeBlock, H2, H3, H4, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part4/free-ran-ue-architecture.png'
import img1 from '@/assets/images/book/part4/free-ran.png'
import img2 from '@/assets/images/book/part4/free-ue.png'
import img3 from '@/assets/images/book/part4/free-console.png'

export const title = 'Chapter 11: Architecture Design of free-ran-ue'

export default function Page() {
  return (
    <>
      <h1 id="chapter-11-architecture-design-of-free-ran-ue">
        Chapter 11: Architecture Design of free-ran-ue
      </h1>

      <H2 id="111-design-philosophy-of-free-ran-ue">11.1 Design Philosophy of free-ran-ue</H2>

      <p>
        <Img src={img0} alt="architecture" />
      </p>

      <p>
        The core objective of free-ran-ue is to provide core network users with a{' '}
        <strong>lightweight, reproducible, and stable</strong> RAN / UE simulator for both control-plane and
        user-plane testing. By adopting a <strong>decoupled</strong> RAN / UE architecture, it more faithfully
        reproduces the interaction procedures and data forwarding behavior observed when a real UE connects to
        a gNB.
      </p>

      <p>
        In addition, free-ran-ue provides a <strong>visualized web-based management interface</strong>,
        enabling users to more intuitively manage and monitor UE connection states within the simulator.
      </p>

      <H2 id="112-software-architecture-of-free-ran-ue">11.2 Software Architecture of free-ran-ue</H2>

      <p>
        The following structure shows the layout of the{' '}
        <A href="https://github.com/free-ran-ue/free-ran-ue">free-ran-ue main repository</A>:
      </p>

      <CodeBlock
        lang="bash"
        code={`.
├── cmd <= CLI control logic program
├── config <= User configuration files
├── console <= Visualized management interface
├── constant <= Global constants
├── gnb <= RAN (gNB) runtime program
├── logger <= Logging utilities
├── main.go <= Main program entry point
├── Makefile <= Build instructions
├── model <= Configuration structure models
├── script <= Scripts
│   ├── 10k-test-script <= Large-scale UE  scripts
│   └── namespace-script <= Namespace scripts
└── ue <= UE runtime implementation`}
      />

      <H2 id="113-ran-gnb">11.3 RAN (gNB)</H2>

      <p>
        <Img src={img1} alt="ran" />
      </p>

      <H3 id="1131-architectural-overview">11.3.1 Architectural Overview</H3>

      <p>
        In a 5G system, the role of the gNB can be summarized in one sentence:{' '}
        <strong>
          correctly connect the UE’s control-plane signaling and user-plane traffic to the core network, and
          forward data to the appropriate destination when required.
        </strong>
      </p>

      <p>
        In free-ran-ue, the RAN (gNB) follows the same principle, but abstracts the “radio air interface” in a
        controllable manner, allowing typical procedures, for example registration, session establishment,
        data transmission, and traffic switching / offloading, to be reproduced without relying on physical
        base stations / real UEs.
      </p>

      <p>You can think of the gNB as a combination of two functional roles:</p>

      <ul>
        <li>
          <strong>Control-plane protocol endpoint</strong>: Responsible for handshaking with the AMF, carrying
          NGAP signaling, and maintaining UE control-plane context on the gNB side.
        </li>

        <li>
          <strong>User-plane forwarder</strong>: Responsible for “encapsulating packets sent from UE into
          GTP-U” toward the UPF, and decapsulating GTP-U packets from the UPF back to the UE.
        </li>
      </ul>

      <H3 id="1132-basic-connectivity">11.3.2 Basic Connectivity</H3>

      <p>
        To bring up both the control plane and user plane, the gNB maintains four fundamental connections /
        channels (from the perspective of “interaction targets,” it can be divided into the core network side
        and the UE side.):
      </p>

      <H4 id="to-core-network">To Core Network</H4>

      <ul>
        <li>
          <strong>Control Plane</strong>: The gNB communicates with the <strong>AMF</strong> via{' '}
          <strong>NGAP</strong>, supporting NG Setup, UE registration signaling, and PDU Session resource
          management.
        </li>

        <li>
          <strong>Data Plane</strong>: The gNB establishes <strong>GTP-U</strong> tunnels with the{' '}
          <strong>UPF</strong> for user data encapsulation, decapsulation, and forwarding.
        </li>
      </ul>

      <H4 id="to-ue-user-equipment">To UE (User Equipment)</H4>

      <ul>
        <li>
          <strong>Control Plane</strong>: Carries the UE’s <strong>NAS</strong> signaling flows (such as
          registration and PDU Session control messages)
        </li>

        <li>
          <strong>Data Plane</strong>: Carries UE user-plane packets (it can be regarded as the transmission
          and reception of “raw IP packets”), which the gNB maps onto GTP-U tunnels toward the core network.
        </li>
      </ul>

      <H3 id="1133-typical-procedures-from-working-to-testable">
        11.3.3 Typical Procedures (From “Working” to “Testable”)
      </H3>

      <p>
        This subsection uses “the procedures most frequently examined during core network testing” to
        illustrate what the gNB does. Message-level details are omitted, instead, each step is described in
        terms of its purpose and outcome.
      </p>

      <H4 id="1-ng-setup-gnb-bootstrapping-with-the-amf">(1) NG Setup: gNB “bootstrapping” with the AMF</H4>

      <p>
        After startup, the gNB must announce itself to the AMF as an available base station by performing NG
        Setup.
      </p>

      <p>
        The goal of this step is to establish a basic cooperative relationship (such as supported
        capabilities, served PLMNs, and TACs) so that subsequent UE registration and session procedures have a
        valid foundation.
      </p>

      <H4 id="2-ue-registration-establishing-ue-control-plane-context">
        (2) UE Registration: establishing UE control-plane context
      </H4>

      <p>When a UE attaches, the gNB carries NAS signaling and facilitates the UE registration procedure.</p>

      <p>
        From a testing perspective, once this step completes, you typically expect AMF / UDM / AUSF-related
        procedures to be triggered correctly, and the gNB to maintain the UE’s control-plane context.
      </p>

      <H4 id="3-pdu-session-establishment-preparing-the-user-plane-path">
        (3) PDU Session Establishment: preparing the user-plane path
      </H4>

      <p>
        During PDU Session establishment, the core network allocates user-plane resources, and the gNB
        receives the corresponding tunnel information so that UE traffic can be correctly routed to the UPF.
      </p>

      <p>
        The key concept here is that the user plane relies on <strong>TEIDs</strong> as identifiers for tunnel
        selection and forwarding.
      </p>

      <H4 id="4-user-plane-forwarding-encapsulation-decapsulation-and-teid-based-routing">
        (4) User-plane forwarding: encapsulation / decapsulation and TEID-based routing
      </H4>

      <p>
        Once tunnels are established, the gNB encapsulates UE uplink packets into GTP-U toward the UPF, and
        decapsulates downlink GTP-U packets from the UPF back to the UE.
      </p>

      <p>
        This is the critical data path for stress testing, throughput / latency evaluation, and multi-UE
        concurrency testing.
      </p>

      <H3 id="1134-xn-interface">11.3.4 Xn Interface</H3>

      <p>
        When implementing inter–base station interactions, gNBs must be able to exchange the necessary
        information that determines “how user-plane traffic should be steered or forwarded between them.”
      </p>

      <p>
        In the current implementation of free-ran-ue, the Xn interface focuses on{' '}
        <strong>exchanging TEIDs and essential forwarding information</strong>, enabling correct handling of
        offloaded user-plane packets.
      </p>

      <p>
        For each gNB, the Xn interface is bound to the address and port configured in the YAML file, for
        example:
      </p>

      <CodeBlock
        lang="yaml"
        code={`xnIp: "10.0.1.2"
xnPort: 31415`}
      />

      <p>
        This listener uses <strong>TCP</strong>. From a user’s perspective, it is sufficient to know that “the
        Xn address / port can be specified in the configuration file.” When extending additional Xn
        interactions in the future, development can proceed directly from the Xn message exchange and
        forwarding logic.
      </p>

      <H3 id="1135-how-the-gnb-records-ue-state">11.3.5 How the gNB Records UE State</H3>

      <ul>
        <li>
          <strong>Regular UEs (served directly by this gNB)</strong>: The gNB needs to maintain both
          control-plane identifiers (e.g., IDs used when coordinating with the AMF) and user-plane tunnel
          information (uplink / downlink TEIDs, UE data-plane addresses, etc.).
        </li>

        <li>
          <strong>Xn UEs (offloaded from other gNBs)</strong>: These entries are primarily for “user-plane
          forwarding purposes,” where the key information consists of TEIDs and data-plane addresses, enabling
          correct packet forwarding between the core network and the UE.
        </li>
      </ul>

      <H2 id="114-ue">11.4 UE</H2>

      <p>
        <Img src={img2} alt="ue" />
      </p>

      <p>
        This section explains how the UE module in free-ran-ue interacts with the gNB, from the perspective of
        “what the UE side actually needs to do,” and how responsibilities are divided between the control
        plane / user plane.
      </p>

      <H3 id="1141-basic-connectivity-ue-gnb">11.4.1 Basic Connectivity (UE ↔ gNB)</H3>

      <p>
        After connecting to the gNB, the UE maintains two core connections (which can also be understood as
        two channels):
      </p>

      <ul>
        <li>
          <strong>Control Plane</strong>: Used for signaling exchange, authentication, and session
          management–related procedures.
        </li>

        <li>
          <strong>Data Plane</strong>: Used for user data transmission; traffic is exchanged through
          established PDU Sessions.
        </li>
      </ul>

      <H3 id="1142-typical-procedures">11.4.2 Typical Procedures</H3>

      <p>In the most common testing scenarios, the UE typically goes through the following sequence:</p>

      <ul>
        <li>
          <strong>UE Registration</strong>: The initial registration procedure, allowing the UE to attach to
          the 5G network and establish control-plane state.
        </li>

        <li>
          <strong>PDU Session Establishment</strong>: Establishment of the user-plane data connection (PDU
          Session) and the local 5G core network ingress interface (<code>ueTun0</code>), enabling user-plane
          communication.
        </li>
      </ul>

      <H3 id="1143-gtp-u-responsibilities-ue-does-not-handle-gtp">
        11.4.3 GTP-U Responsibilities (UE Does Not Handle GTP)
      </H3>

      <p>
        In the free-ran-ue design, <strong>the UE does not participate in any GTP procedures</strong>.
      </p>

      <p>
        All <strong>GTP-U</strong>–related encapsulation, decapsulation, and tunnel handling are performed
        entirely by the <strong>gNB</strong>. The UE only needs to focus on the generation and reception of
        “control-plane signaling” and “raw user data.”
      </p>

      <H2 id="115-web-console">11.5 Web Console</H2>

      <p>
        <Img src={img3} alt="console" />
      </p>

      <p>
        The console provided by free-ran-ue is effectively a management interface that continuously retrieves
        information from gNB APIs. By configuring which gNBs are to be managed in the console, the console
        backend directly pulls status data from the target gNBs, including both gNB operational information
        and connected UE information, and presents this data in a visualized form—reducing observability
        overhead during integration testing.
      </p>

      <p>
        From a “user-experience” perspective, the Web Console addresses a very practical pain point: when
        running multiple gNBs, multiple UEs, or even multiple scenario scripts simultaneously, relying solely
        on terminal logs makes it difficult to quickly answer questions such as “How many UEs are currently
        connected?”, “Which UE is stuck in which procedure?”, or “Is the user plane actually forwarding
        traffic?”. The console allows issues to be quickly localized via a “status dashboard,” after which
        logs and traces can be used for deeper analysis.
      </p>

      <H3 id="1151-operating-model-polling-pull-based">11.5.1 Operating Model (Polling / Pull-based)</H3>

      <p>
        The console adopts “a pull-based model,” where the console actively retrieves data, rather than having
        gNBs push data to it. The advantages of this design include:
      </p>

      <ul>
        <li>
          <strong>Simpler deployment</strong>: As long as the console can reach the gNB APIs, it can begin
          managing and displaying status.
        </li>

        <li>
          <strong>Consistent multi-gNB management</strong>: Adding a gNB to be managed is essentially
          equivalent to adding a new API data source.
        </li>

        <li>
          <strong>Test-friendly behavior</strong>: In CI or test environments, pull-based models are generally
          easier to deploy across network boundaries and NAT / firewall constraints.
        </li>
      </ul>

      <H3 id="1152-common-observability-data">11.5.2 Common Observability Data</H3>

      <ul>
        <li>
          <strong>gNB information</strong>: Basic configuration, runtime state, and established core-network
          and user-plane connectivity.
        </li>

        <li>
          <strong>UE lists and status</strong>: Number of connected UEs, UE registration / session states, and
          key user-plane indicators (e.g., whether corresponding data paths have been successfully
          established).
        </li>
      </ul>

      <H2 id="116-chapter-summary">11.6 Chapter Summary</H2>

      <p>
        This chapter decomposed free-ran-ue into three core components from an architectural perspective: RAN
        (gNB), UE, and the Web Console. Together, they can be understood as a complete “testable data path”:
        the UE generates control-plane / user-plane behavior; the gNB anchors control-plane signaling to the
        AMF and user-plane traffic to the UPF via GTP-U; and the console provides an accessible entry point
        for observing and managing the overall system state.
      </p>

      <p>After completing this chapter, you should at least grasp the following key points:</p>

      <ul>
        <li>
          <strong>Separation of control plane and user plane</strong>: The UE focuses on signaling and user
          data, while GTP-U encapsulation / decapsulation, and tunnel handling are the responsibility of the
          gNB.
        </li>

        <li>
          <strong>Observation points in typical procedures</strong>: Successful UE registration indicates
          control-plane context establishment; only after PDU Session establishment does a stable user-plane
          data path (e.g., traffic via <code>ueTun0</code>) exist.
        </li>

        <li>
          <strong>Role of the console</strong>: By pulling status information from gNB APIs using a pull /
          polling model, the console enables rapid visibility into gNB / UE connectivity and shortens
          troubleshooting time.
        </li>
      </ul>

      <p>
        The next chapter builds on this architecture and walks through connecting free-ran-ue to free5GC in
        practice, including configuration, startup order, and common integration issues and troubleshooting
        guidance, turning the simulator into a truly reusable system-level testing tool.
      </p>
    </>
  )
}
