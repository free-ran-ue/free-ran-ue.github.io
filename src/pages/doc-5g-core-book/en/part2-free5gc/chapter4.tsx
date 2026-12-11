import { Callout, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part2/sbi.png'
import img1 from '@/assets/images/book/part2/protocol.png'
import img2 from '@/assets/images/book/part2/fsm.png'

export const title = 'Chapter 4: AMF Deep Dive'

export default function Page() {
  return (
    <>
      <h1 id="chapter-4-amf-deep-dive">Chapter 4: AMF Deep Dive</h1>

      <H2 id="41-the-role-of-amf-in-the-core-network">4.1 The Role of AMF in the Core Network</H2>

      <p>
        <Img src={img0} alt="sbi" />
      </p>

      <p>
        In the 5G Core Network, the AMF (<strong>Access and Mobility Management Function</strong>) is the
        “first stop” for all UEs entering the 5GC. When a mobile device powers on, initiates registration,
        establishes a PDU session, or moves into a new area, almost all related control signaling passes
        through the AMF first. The AMF then coordinates subsequent processing with other NFs (such as SMF,
        AUSF, UDM, PCF, and others).
      </p>

      <p>From a functional perspective, the AMF is mainly responsible for the following:</p>

      <ul>
        <li>
          <strong>Access control and registration management</strong>: Handling UE registration, updates, and
          de-registration, and deciding whether a UE is allowed to access the network.
        </li>

        <li>
          <strong>Mobility and connection management</strong>: Tracking the UE’s Tracking Area (TA), managing
          RRC / NAS connection states, and assisting with handover and reselection procedures.
        </li>

        <li>
          <strong>Security and authentication coordination</strong>: Working with NFs such as AUSF and UDM to
          complete UE authentication and establish security contexts, ensuring protection of signaling and
          data across the radio and core network domains.
        </li>

        <li>
          <strong>Session establishment coordination</strong>: When a UE requests to establish a PDU session,
          the AMF selects an appropriate SMF based on policy and topology, and helps establish the context
          between the UE and the SMF / UPF.
        </li>
      </ul>

      <p>
        In terms of interfaces, the AMF connects <strong>N1 (NAS signaling between UE and AMF)</strong> on one
        side and <strong>N2 (NGAP signaling between gNB and AMF)</strong> on the other, while also
        communicating with other core NFs via various Nn interfaces over the SBA. You can therefore think of
        the AMF as the “front desk and traffic control center of the 5GC control plane,” translating requests
        from the radio side into internal core network service invocations.
      </p>

      <Callout type="Caution">
        <p>
          Although NAS are messages exchanged between the UE and the AMF, they are actually encapsulated by
          the RAN inside NGAP messages and delivered to the AMF’s N2 interface over SCTP! The UE does not send
          NAS messages directly to the AMF!
        </p>
      </Callout>

      <H2 id="42-the-n2-interface-and-related-protocols">4.2 The N2 Interface and Related Protocols</H2>

      <p>
        <Img src={img1} alt="protocol" />
      </p>

      <H2 id="421-n2">4.2.1 N2</H2>

      <p>
        The N2 interface is the control plane interface between the 5G RAN (gNB) and the 5GC control plane
        (AMF). It mainly carries:
      </p>

      <ul>
        <li>
          Signaling coordination between the gNB and AMF, such as UE attach, tracking area updates, and
          handover procedures
        </li>

        <li>
          Bearing UE NAS messages, which are{' '}
          <strong>encapsulated within NGAP messages and forwarded to the AMF for processing</strong>
        </li>
      </ul>

      <p>
        In the protocol stack, the N2 interface typically uses <strong>SCTP</strong> as the transport-layer
        protocol over IP, with <strong>NGAP</strong> running at the application layer. <strong>NAS</strong>{' '}
        messages between UE and core network are encapsulated inside NGAP messages and relayed to the AMF via
        N2, as illustrated in the protocol stack diagram above.
      </p>

      <H3 id="422-sctp">4.2.2 SCTP</H3>

      <p>
        SCTP (Stream Control Transmission Protocol) is a message-oriented transport-layer protocol that
        supports multi-homing and multi-streaming. In the 5G N2 interface, it is used to carry NGAP messages.
        Compared to the more commonly known TCP, SCTP has several characteristics that make it particularly
        suitable for telecom signaling:
      </p>

      <ul>
        <li>
          <strong>Multi-streaming</strong>: Multiple independent streams can be established within a single
          connection, reducing head-of-line blocking and preventing different types of signaling from blocking
          each other.
        </li>

        <li>
          <strong>Multi-homing</strong>: An endpoint can bind to multiple IP addresses, allowing rapid
          failover to a backup path in case one path fails, thereby improving reliability.
        </li>

        <li>
          <strong>Message-oriented with explicit message boundaries</strong>: This aligns well with the “one
          signal per message” usage model, making telecom protocol implementation more straightforward.
        </li>
      </ul>

      <p>
        In practice, the gNB and the AMF each establish an SCTP connection on dedicated N2 IP / port pairs,
        and all subsequent NGAP messages are exchanged over this connection.
      </p>

      <H3 id="423-ngap">4.2.3 NGAP</H3>

      <p>
        NGAP (Next Generation Application Protocol) is the application-layer signaling protocol running on the
        N2 interface. It defines the message formats and procedures used by the gNB and AMF for various
        control-plane processes. Common NGAP procedures include:
      </p>

      <ul>
        <li>
          Initial UE Message / Initial Context Setup: Used for context establishment during initial UE
          registration or PDU session setup
        </li>

        <li>UE Context Release: Releasing UE context between the gNB and AMF</li>

        <li>
          Handover Preparation / Handover Resource Allocation: Coordinating signaling during UE handover
          between different gNBs
        </li>
      </ul>

      <p>Within the free5GC AMF, the NGAP module is responsible for:</p>

      <ul>
        <li>Decoding NGAP PDUs received over SCTP</li>

        <li>
          Dispatching messages to the appropriate handlers based on PDU type (for example, handling Initial UE
          Message or UE Context Release)
        </li>

        <li>Extracting the NAS payload (N1 messages) from NGAP and passing it to the NAS processing logic</li>
      </ul>

      <H3 id="424-nas">4.2.4 NAS</H3>

      <p>
        NAS (Non-Access Stratum) is the control-plane signaling layer between the UE and the 5GC. From the
        UE’s perspective, it is the layer that “talks directly to the core network.” NAS is responsible for:
      </p>

      <ul>
        <li>UE registration, update, and de-registration procedures</li>

        <li>Requests and responses for PDU session establishment, modification, and release</li>

        <li>Control procedures such as Security Mode Control and Identity management</li>
      </ul>

      <p>In terms of the delivery path, NAS messages are transmitted as follows:</p>

      <ol>
        <li>Between the UE and the gNB, NAS messages are encapsulated in RRC messages</li>

        <li>Upon reaching the gNB, the NAS payload is wrapped inside appropriate NGAP messages</li>

        <li>
          The messages are sent to the AMF over N2 / SCTP, where the AMF’s NAS logic decodes and processes
          them
        </li>
      </ol>

      <Callout type="Note">
        <p>As shown in the protocol stack diagram above, NAS messages can be divided into two types:</p>

        <ul>
          <li>NAS-MM: Messages from the UE to the AMF</li>

          <li>
            NAS-SM: Messages from the UE to the SMF, however, NAS-SM messages are still received by the AMF
            first and then forwarded to the SMF via the SBI
          </li>
        </ul>
      </Callout>

      <H2 id="43-amf-startup-procedure">4.3 AMF Startup Procedure</H2>

      <Callout type="Note">
        <p>
          The startup procedure described here applies to all SBI-based NFs except the NRF. When other NFs are
          introduced later, this procedure will not be repeated in detail.
        </p>
      </Callout>

      <p>
        In the free5GC implementation, the AMF startup procedure can be roughly divided into the following
        steps, which align closely with the generic NF structure introduced in Chapter 3:
      </p>

      <ol>
        <li>
          <p>
            <strong>Load Configuration and Initialize the Logger</strong>
          </p>

          <p>
            The startup program first loads the AMF configuration files (such as local IP / port, PLMN / TA
            lists, NRF address, SCTP parameters, etc.), and initializes the logging system accordingly to
            ensure consistent log output across all modules.
          </p>
        </li>

        <li>
          <p>
            <strong>Create the AMF Context</strong>
          </p>

          <p>Next, the global AMF context is created, which includes:</p>

          <ul>
            <li>Network topology and PLMN / TA configuration</li>

            <li>SBI client settings required for communication with other NFs</li>

            <li>Internal caches, state tables, and timers</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Initialize the SBI Server and Register with the NRF</strong>
          </p>

          <p>
            The AMF starts its SBI HTTP server to expose services externally, and at the same time registers
            its service capabilities and endpoints with the NRF, allowing other NFs to discover and invoke the
            AMF via the SBA.
          </p>
        </li>

        <li>
          <p>
            <strong>Start N2 (SCTP / NGAP) Modules</strong>
          </p>

          <p>
            Starts the SCTP listener on the N2 interface, initializes the NGAP protocol handling modules, and
            prepares to receive NGAP messages from the gNB along with the encapsulated NAS payloads.
          </p>
        </li>

        <li>
          <p>
            <strong>Enter the Event Loop to Handle Signaling and Errors</strong>
          </p>

          <p>Finally, the AMF enters the main event loop, continuously handling:</p>

          <ul>
            <li>NGAP / NAS messages from N2</li>

            <li>SBI requests from other NFs</li>

            <li>Internal timer events and state machine updates</li>
          </ul>
        </li>
      </ol>

      <p>
        When reading the AMF source code, you can follow these steps from the startup entry point to trace the
        code paths for configuration loading, context creation, SBI registration, and N2 listener
        initialization.
      </p>

      <H2 id="44-amf-fsm-state-machine">4.4 AMF FSM State Machine</H2>

      <p>
        In its implementation, the AMF makes extensive use of <strong>FSMs (Finite State Machines)</strong> to
        manage UE states and signaling flows. The reason is straightforward:
      </p>

      <p>
        For each UE, the journey from “not yet connected” to “successfully registered, with PDU sessions
        established, and eventually de-registered” is essentially a sequence of transitions between different
        states. Each state only allows specific events and transitions. Without a clear state machine, the
        code would easily degrade into complex and hard-to-maintain chains of if-else statements.
      </p>

      <p>The current state machine in free5GC’s AMF can be roughly illustrated by the diagram below:</p>

      <p>
        <Img src={img2} alt="fms" />
      </p>

      <p>
        The AMF updates the UE context state according to this state machine, starting from the initial
        de-registered state. In the diagram, the three colors represent:
      </p>

      <ul>
        <li>Orange: An event is triggered, transitioning to the next state</li>

        <li>Green: The event succeeds, transitioning to the next state</li>

        <li>Red: The event fails, reverting to a previous state (often back to the initial state)</li>
      </ul>

      <Callout type="Tip">
        <p>You don’t need to memorize the FSM in detail. A simple way to think about it is:</p>

        <ol>
          <li>The phone powers on and starts registration</li>

          <li>Basic information is verified on both sides</li>

          <li>Security mode is confirmed</li>

          <li>A UE record instance is created in the AMF</li>

          <li>Registration succeeds!</li>
        </ol>
      </Callout>

      <H2 id="45-amf-operational-responsibilities">4.5 AMF Operational Responsibilities</H2>

      <Callout type="Note">
        <p>
          In this section, we walk through AMF behavior from the UE’s perspective, explaining how the AMF
          processes messages from the UE and the RAN. By using everyday analogies, we aim to make it easier
          for beginners to understand how the core network handles this information.
        </p>
      </Callout>

      <H3 id="451-ue-registration">4.5.1 UE Registration</H3>

      <p>
        We start with the most common and critical procedure: <strong>UE registration</strong>. You can think
        of registration as “checking in at an airport counter.” The UE presents its identity and requirements
        to the AMF, and after validation, the AMF creates a “passenger profile” that serves as the basis for
        all subsequent actions.
      </p>

      <p>From the UE’s perspective, registration roughly proceeds as follows:</p>

      <ol>
        <li>
          When the UE powers on or enters a state requiring service, it establishes a connection with the gNB
          via RRC and sends a <strong>Registration Request (NAS message)</strong> to the gNB.
        </li>

        <li>
          The gNB encapsulates this NAS payload into an Initial UE Message (NGAP) and forwards it to the AMF
          over N2 / SCTP.
        </li>

        <li>
          Upon receiving the message, the AMF evaluates the registration cause, PLMN / TA information, and UE
          capabilities, decides whether to accept the UE, and triggers authentication and subscription data
          retrieval with AUSF / UDM.
        </li>

        <li>
          Once security and subscription checks succeed, the AMF sends a Registration Accept to the UE and
          creates a corresponding UE context internally (including identity information, TA lists, and
          security parameters).
        </li>
      </ol>

      <p>
        As long as the UE remains in the “registered” state, the AMF handles various update and
        mobility-related events according to the FSM design.
      </p>

      <H3 id="452-ue-pdu-session-establishment">4.5.2 UE PDU Session Establishment</H3>

      <p>
        After registration, the UE must establish at least one <strong>PDU Session</strong> to actually access
        data services. This can be likened to “collecting a boarding pass and seat assignment after airport
        check-in.”
        <br /> The UE specifies its desired connectivity (such as DNN / slice and QoS), and the AMF is
        responsible for selecting suitable SMF / UPF instances and coordinating end-to-end path establishment.
      </p>

      <p>From the UE’s perspective, PDU session establishment works roughly as follows:</p>

      <ol>
        <li>
          The UE sends a PDU Session Establishment Request (NAS-SM message), containing information such as
          DNN, S-NSSAI, and requested SSC mode, to the AMF via N2.
        </li>

        <li>
          The AMF verifies the UE’s registration and security status, and selects an appropriate SMF based on
          policy and topology (possibly querying the NRF for available SMF instances).
        </li>

        <li>
          The AMF sends a PDU session creation request to the selected SMF via the SBI (for example,{' '}
          <code>Nsmf_PDUSession_Create</code>) and waits for the SMF to respond with the allocated IP address,
          UPF information, and QoS settings.
        </li>

        <li>
          Finally, the AMF responds to the UE via NAS (PDU Session Establishment Accept) and coordinates with
          the gNB to complete the corresponding N3 / N9 paths and QoS configuration.
        </li>
      </ol>

      <p>
        In this process, the AMF acts as a “<strong>proxy and coordinator</strong>.” It does not directly
        handle user-plane packets, but instead translates UE service requirements into actual routing and
        resource allocation performed by the SMF / UPF.
      </p>

      <H3 id="453-ue-de-registration">4.5.3 UE De-registration</H3>

      <p>
        Every journey eventually comes to an end. When the UE powers off, explicitly disconnects, or is
        released by the network due to inactivity, it enters the <strong>de-registration</strong> procedure.
        The goal of this step is to gracefully clean up resources on both the UE and network sides.
      </p>

      <p>From the UE’s perspective, de-registration generally involves:</p>

      <ol>
        <li>
          <p>
            The UE actively sends a Deregistration Request (NAS-MM message), or the network triggers
            de-registration under certain conditions.
          </p>
        </li>

        <li>
          <p>After receiving the request, the AMF:</p>

          <ul>
            <li>
              Notifies the relevant SMF / UPF instances to release associated PDU sessions and resources
            </li>

            <li>Updates it own UE context state (from “registered” back to “de-registered”)</li>

            <li>Clears cached state in other NFs (such as PCF and UDM) if necessary</li>
          </ul>
        </li>

        <li>
          <p>
            Finally, the AMF sends a De-registration Accept to the UE, marking the official end of this
            “journey.”
          </p>
        </li>
      </ol>

      <p>
        Through a complete de-registration procedure, the network ensures that resources are properly
        reclaimed, avoiding leftover contexts or QoS configurations caused by abnormal disconnections or
        timeouts.
      </p>

      <H3 id="454-other-procedures">4.5.4 Other Procedures</H3>

      <p>
        In addition to the core procedures described above, the AMF also handles many other mobility- and
        access-related operations, such as:
      </p>

      <ul>
        <li>Tracking Area Update (TAU) and related timer management</li>

        <li>Paging (call for idle UEs) and service request procedures</li>

        <li>Handover procedures</li>
      </ul>

      <p>
        These functions play important roles in day-to-day network operation. However, in this book we first
        focus on the three main flows—
        <strong>registration, PDU session establishment, and de-registration</strong>—to help readers clearly
        understand the core interactions between the AMF and the UE before diving deeper into other features.
      </p>

      <H2 id="46-chapter-summary">4.6 Chapter Summary</H2>

      <p>
        This chapter explained how the AMF, as the “first stop” for UEs entering the 5GC, connects N1 / N2
        signaling on one side and collaborates with NFs such as SMF, AUSF, UDM, and PCF over the SBA on the
        other, completing access control, mobility management, security coordination, and PDU session
        establishment.
      </p>

      <p>
        We then analyzed the AMF from an implementation perspective through the N2 protocol stack (SCTP / NGAP
        / NAS), the startup procedure, and the FSM state machine, breaking down how the AMF processes messages
        and manages the UE lifecycle.
      </p>

      <p>
        Finally, from the UE’s point of view, this chapter walked through the three main flows—registration,
        PDU session establishment, and de-registration—and briefly highlighted other procedures such as TAU,
        paging, and handover, providing the necessary background for subsequent deep dives into NFs such as
        the SMF and UPF.
      </p>
    </>
  )
}
