import { Callout, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part1/5gc.png'
import img1 from '@/assets/images/book/part1/5gc-n.png'

export const title = 'Chapter 2: 5G Core Network Overview from 3GPP Perspective'

export default function Page() {
  return (
    <>
      <h1 id="chapter-2-5g-core-network-overview-from-3gpp-perspective">
        Chapter 2: 5G Core Network Overview from 3GPP Perspective
      </h1>

      <p>
        In Chapter 1, we started by discussing “why a core network is needed” and “the evolution and
        limitations of the 4G EPC.” From this chapter onward, we will adopt a{' '}
        <strong>3GPP-centric perspective</strong> to examine the design of the entire 5G System (5GS),
        covering: how standards are defined, the overall system architecture, and the meaning of commonly
        referenced 5G concepts such as SBA and interfaces (N1/N2/N3…).
      </p>

      <Callout type="Important">
        <p>
          The goal of this chapter is not to make you memorize all the specification numbers, but to help you
          first build a <strong>sense of the overall structure</strong>:
        </p>

        <p>
          “what the overall 5G system looks like” and “how the control and user planes are separated.”
          Detailed discussions of key concepts and the concrete roles of each Network Function (NF) will be
          covered later.
        </p>
      </Callout>

      <H2 id="21-overview-of-3gpp-and-5g-system-standardization">
        2.1 Overview of 3GPP and 5G System Standardization
      </H2>

      <p>
        To understand the 5G core network, the first step is to clarify two questions:{' '}
        <strong>Who defines the specifications, and what do those specifications look like?</strong>
      </p>

      <H3 id="211-what-is-3gpp">2.1.1 What is 3GPP?</H3>

      <p>
        3GPP (3rd Generation Partnership Project) is an international standardization organization responsible
        for defining technical standards for 3G, 4G, and 5G systems. It is not a single company, but a
        “collaborative partnership platform” whose members include network equipment vendors, mobile
        operators, chipset manufacturers, research institutions and so on.
      </p>

      <p>Within 3GPP, the work is broadly divided into three major domains:</p>

      <ul>
        <li>
          <p>
            <strong>{'SA (Service & System Aspects)'}</strong>
          </p>

          <p>
            Responsible for the design of the “overall architecture” and “service requirements.” This includes
            topics such as the overall architecture of the 5G System (5GS), how network functions are
            decomposed, what interfaces exist between them, and what types of services are supported.
          </p>
        </li>

        <li>
          <p>
            <strong>RAN (Radio Access Network)</strong>
          </p>

          <p>
            Focuses on “radio access technologies,” specifically the NR (New Radio) protocol stack, signaling
            design, and air-interface specifications. The commonly referenced 38.xxx series (e.g., TS 38.300
            and TS 38.331) are the specifications that define the RAN.
          </p>
        </li>

        <li>
          <p>
            <strong>{'CT (Core Network & Terminals)'}</strong>
          </p>

          <p>
            Responsible for “core network and terminal signaling protocols.” This includes how the UE
            interacts with the core network, the definition of NAS / NGAP signaling, and the detailed
            procedures for call and session handling.
          </p>
        </li>
      </ul>

      <Callout type="Tip">
        <p>A simple way to remember this:</p>

        <ul>
          <li>{'SA: defines what 5G looks like (architecture & services)'}</li>

          <li>RAN: defines how radio transmission works</li>

          <li>CT: defines how signaling flows and how procedures are executed</li>
        </ul>
      </Callout>

      <H3 id="212-the-roles-of-23501-23502">2.1.2 The Roles of 23.501 / 23.502</H3>

      <p>
        Among the specifications related to the 5G core network, the following two Technical Specifications
        (TS) are referenced most frequently:
      </p>

      <ul>
        <li>
          <p>
            <strong>TS 23.501 - System Architecture</strong>
          </p>

          <p>This document defines “the overall architecture of the 5G system,” including:</p>

          <ul>
            <li>The network functions (NFs), such as AMF, SMF, UPF, and others</li>

            <li>The interfaces between them (N1, N2, N3, N4, N6, Nn, etc.)</li>

            <li>How different service scenarios (eMBB / URLLC / mMTC) are supported architecturally</li>
          </ul>

          <p>23.501 can be thought of as “the architecture blueprints of 5G.”</p>
        </li>

        <li>
          <p>
            <strong>TS 23.502 - Procedures</strong>
          </p>

          <p>It describes “how the system operates when events occur”, such as:</p>

          <ul>
            <li>UE registration procedures</li>

            <li>Establishment and release of PDU Sessions</li>

            <li>High-level handover procedures</li>
          </ul>
        </li>
      </ul>

      <Callout type="Tip">
        <p>A simple way to remember this:</p>

        <ul>
          <li>23.501 is “the architectural blueprint of 5G SA”</li>

          <li>
            23.502 is “the operational handbook describing how the system behaves in different scenarios”
          </li>
        </ul>
      </Callout>

      <H3 id="213-the-38x-series-and-ran-signaling">2.1.3 The 38.x Series and RAN Signaling</H3>

      <p>
        The specifications discussed above are primarily core-network-oriented. On the radio access (RAN) side
        of 5G, you will frequently encounter documents starting with <strong>38.xxx</strong>, for example:
      </p>

      <ul>
        <li>
          <strong>TS 38.300</strong>: Describes the overall architecture of NR and NG-RAN
        </li>

        <li>
          <strong>TS 38.331</strong>: Defines the RRC (Radio Resource Control) protocol, i.e., the control
          signaling between the UE and the gNB
        </li>

        <li>
          Additional 38.3xx / 38.4xx specifications cover details of the physical layer, MAC, RLC, PDCP, and
          related protocols
        </li>
      </ul>

      <p>
        These documents primarily address “UE ↔ gNB (base station)” interactions. Since this book focuses on
        the <strong>5G Core (5GC)</strong>, RAN signaling will only be briefly referenced when necessary,
        mainly to help establish end-to-end context.
      </p>

      <H3 id="214-5gc-nr-5gs">2.1.4 5GC + NR = 5GS</H3>

      <p>According to 3GPP definitions, the “5G System (5GS)” consists of two main parts:</p>

      <ul>
        <li>
          <strong>5GC (5G Core)</strong>: the primary focus of this book
        </li>

        <li>
          <strong>NR (New Radio) / NG-RAN</strong>: the new radio access network (including gNB)
        </li>
      </ul>

      <p>Together, these form a complete 5G system.</p>

      <p>
        Therefore, the 5G System (5GS) can be understood as{' '}
        <strong>“the end-to-end network formed by the 5G Core (5GC) and NR.”</strong>
      </p>

      <H2 id="22-5g-system-overview-5gs-overview">2.2 5G System Overview (5GS Overview)</H2>

      <p>
        Before diving into details, let’s first look at the overall structure of the 5G system from a
        high-level perspective.
      </p>

      <H3 id="221-ue-ran-5gc-dn-the-path-from-device-to-service">
        2.2.1 UE - RAN - 5GC - DN: The Path from Device to Service
      </H3>

      <p>
        From a user’s point of view, when a smartphone(UE) accesses the network, the data path typically goes
        through the following layers:
      </p>

      <p>
        <Img src={img0} alt="5gc" />
      </p>

      <ul>
        <li>
          <strong>UE (User Equipment)</strong>: smartphones, CPEs, IoT devices, etc.
        </li>

        <li>
          <strong>RAN (Radio Access Network, i.e., gNB / NG-RAN)</strong>: converts radio signals into packets
          and connects them to the core network
        </li>

        <li>
          <strong>5GC (5G Core)</strong>: handles registration, identity management, routing, policy control,
          and charging
        </li>

        <li>
          <strong>DN (Data Network)</strong>: such as the Internet, enterprise private networks, public cloud
          VPCs, or IMS networks
        </li>
      </ul>

      <H3 id="222-division-of-responsibilities-between-the-ran-and-the-core">
        2.2.2 Division of Responsibilities Between the RAN and the Core
      </H3>

      <ul>
        <li>
          <p>
            <strong>The RAN acts like an “access station”</strong>
          </p>

          <ul>
            <li>
              Managing radio resources: who is allowed to transmit, how much data can be transmitted, and
              which modulation and coding schemes are used
            </li>

            <li>Packaging each UE’s user data and forwarding it toward the core network</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>The Core acts like a “command center and traffic dispatcher”</strong>
          </p>

          <ul>
            <li>
              Determining the UE’s identity, whether it is authorized to access the network, and which path
              its traffic should follow
            </li>

            <li>
              Deciding which Data Network (DN) the packets should be routed to, and what QoS and policy rules
              should be applied
            </li>
          </ul>
        </li>
      </ul>

      <p>
        This division of responsibilities is conceptually similar to that of the 4G era. However, in 5G, the
        separation between the control plane and the user plane is made much more explicit, enabling greater
        optimization and more flexible deployment options.
      </p>

      <H2 id="23-sba-service-based-architecture">2.3 SBA (Service-Based Architecture)</H2>

      <p>
        In the 4G EPC, many network functions communicate with each other using <strong>Diameter</strong> or
        other traditional telecom protocols. With the 5G core network, 3GPP introduced a major architectural
        shift: <strong>the adoption of a Service-Based Architecture (SBA) built on HTTP and JSON</strong>.
      </p>

      <H3 id="231-why-move-from-diameter-to-http-json">2.3.1 Why Move from Diameter to HTTP + JSON?</H3>

      <p>There are several key reasons for this transition:</p>

      <ul>
        <li>
          Bringing telecom networks closer to the IT and cloud technology stack, making it easier to integrate
          existing tools and ecosystems
        </li>

        <li>
          Making interactions between network functions more “microservices-like”: each network function
          exposing a clearly defined set of APIs
        </li>

        <li>
          Offering advantages over Diameter in terms of multiplexing, latency characteristics, and deployment
          flexibility
        </li>
      </ul>

      <p>
        For developers and researchers, this also means that parts of the 5G core network logic can be
        understood and implemented using familiar web technologies.
      </p>

      <H3 id="232-what-is-a-service-based-interface-sbi">2.3.2 What Is a Service-Based Interface (SBI)?</H3>

      <p>In an SBA, each Network Function (NF) exposes its capabilities as services, for example:</p>

      <ul>
        <li>AMF provides services related to UE registration and access management</li>

        <li>SMF provides services related to PDU session management</li>

        <li>PCF provides services related to policy control</li>
      </ul>

      <p>
        These services communicate through a unified conceptual interface known as the{' '}
        <strong>Service-Based Interface (SBI)</strong>. In practice, an SBI is implemented as a set of HTTP +
        JSON APIs.
      </p>

      <Callout type="Tip">
        <p>
          You can think of SBA as follows: “each network function in the 5G core acts as a service provider,
          and they invoke each other using REST-style APIs.”
        </p>
      </Callout>

      <H3 id="233-advantages-of-sba">2.3.3 Advantages of SBA</H3>

      <p>
        Compared to traditional point-to-point, interface-specific interactions between network functions, SBA
        offers several clear advantages:
      </p>

      <ul>
        <li>
          <strong>Scalability</strong>: When the load on a particular NF increases, additional instances can
          be deployed. As long as they are registered with the NRF, they can be used dynamically.
        </li>

        <li>
          <strong>Replaceability</strong>: Multiple implementations or versions of the same NF can coexist,
          potentially from different vendors, with compatibility achieved through standardized APIs.
        </li>

        <li>
          <strong>Interoperability</strong>: By adhering to common API specifications, different
          implementations can interoperate more easily, reducing vendor lock-in.
        </li>

        <li>
          <strong>Testability</strong>: Developers and testers can validate individual NFs or specific APIs in
          isolation, without having to deploy the entire system end to end.
        </li>
      </ul>

      <H2 id="24-5g-interfaces-and-protocol-classification-n1-n2-n3-n4-n6-sba">
        2.4 5G Interfaces and Protocol Classification (N1 / N2 / N3 / N4 / N6 / SBA)
      </H2>

      <p>
        This section is one of the core parts of the chapter. We organize the commonly used 5G interfaces
        based on the distinction between the “control plane and the user plane.”
      </p>

      <p>
        <Img src={img1} alt="5gc-n" />
      </p>

      <H3 id="241-control-plane-interfaces">2.4.1 Control Plane Interfaces</H3>

      <p>
        The control plane is primarily responsible for “signaling and coordination,” rather than carrying
        large volumes of user data. Common control-plane interfaces include the following:
      </p>

      <ul>
        <li>
          <p>
            <strong>N1: UE ↔ 5GC (NAS)</strong>
          </p>

          <ul>
            <li>
              This interface carries high-level control signaling between the UE and the 5GC, such as
              registration procedures and PDU session establishment requests.
            </li>

            <li>
              The signaling content is referred to as <strong>NAS (Non-Access Stratum)</strong> and is
              transported via the RAN to the AMF.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>N2: RAN ↔ 5GC (NGAP)</strong>
          </p>

          <ul>
            <li>This is the control interface between the gNB and the 5GC, specifically the AMF.</li>

            <li>
              It uses the <strong>NGAP</strong> protocol, which handles functions such as UE context setup,
              handover control, and PDU Session-related control signaling.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>N4: SMF ↔ UPF (PFCP)</strong>
          </p>

          <ul>
            <li>
              This interface is used by the SMF to instruct the UPF on how to establish or update forwarding
              rules, such as which Data Network (DN) packets should be routed to and which QoS parameters
              should be applied.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Nn: 5GC NF ↔ NF (SBA / HTTP/2)</strong>
          </p>

          <ul>
            <li>
              This is a collective term representing service-based interactions between network functions
              within the 5GC.
            </li>

            <li>
              These interactions are implemented using HTTP/2 and JSON, i.e., the Service-Based Interface
              (SBI) discussed earlier; typical examples include interactions between the AMF and SMF, or
              between the SMF and PCF.
            </li>
          </ul>
        </li>
      </ul>

      <H3 id="242-user-plane-interfaces">2.4.2 User Plane Interfaces</H3>

      <p>
        The user plane represents the path that “actually carries user data, such as packets for video
        streaming, web browsing, and data transfer”:
      </p>

      <ul>
        <li>
          <p>
            <strong>N3: RAN ↔ UPF (GTP-U)</strong>
          </p>

          <ul>
            <li>This interface provides the user-plane tunnel between the gNB and the UPF.</li>

            <li>
              It uses the GTP-U protocol to encapsulate UE IP packets, similar to the S1-U interface in 4G.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>N6: UPF ↔ DN (Data Network)</strong>
          </p>

          <ul>
            <li>
              This interface connects the UPF to external data networks, such as the public Internet or
              enterprise private networks.
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="25-overview-of-key-5g-core-procedures">2.5 Overview of Key 5G Core Procedures</H2>

      <p>
        This section introduces several of the most important procedures in 5G at a “conceptual level.” Rather
        than diving into the detailed behavior of each network function, the goal here is to help you first
        see the overall storyline of how the system operates.
      </p>

      <H3 id="251-registration-procedure-nas-ngap">2.5.1 Registration Procedure (NAS / NGAP)</H3>

      <p>
        Registration can be viewed as the “registration / login procedure” in 5G. At a high level, it consists
        of the following key steps:
      </p>

      <ol>
        <li>
          <strong>UE initiates a Registration Request</strong>: When the UE powers on or enters a 5G network,
          it sends a NAS Registration Request to the AMF via the RAN.
        </li>

        <li>
          <strong>UE context establishment</strong>: After receiving the request, the AMF creates a “context”
          for the device, which includes information such as identity, location, and capabilities.
        </li>

        <li>
          <strong>Security-related procedures</strong>: These include authentication and security mode
          control, ensuring that subsequent signaling and data transmission are protected and encrypted.
        </li>

        <li>
          <strong>Registration Complete</strong>: After all required exchanges and configurations are
          completed, the UE responds with Registration Complete to indicate that it has successfully “logged
          in” to the 5G network.
        </li>
      </ol>

      <Callout type="Tip">
        <p>
          The <strong>registration</strong> procedure is the first <strong>access</strong> procedure initiated
          by the UE toward the core network when it powers on or exits airplane mode.
        </p>
      </Callout>

      <H3 id="252-pdu-session-procedure">2.5.2 PDU Session Procedure</H3>

      <p>
        In 4G, we often refer to <strong>Bearers</strong>. In 5G, the corresponding core concept is the{' '}
        <strong>PDU session</strong>, which you can think of as “a <strong>logical connection</strong> between
        the UE and a specific Data Network (DN).”
      </p>

      <p>At a high level, the procedure works as follows:</p>

      <ol>
        <li>
          <strong>UE requests PDU session establishment</strong>: When the UE wants to access the Internet or
          connect to a specific service, it sends a PDU Session Establishment Request.
        </li>

        <li>
          <strong>SM control-plane decisions</strong>: The SMF in the core network determines which UPF and
          which DN the PDU session should be associated with, as well as the QoS parameters to be applied.
        </li>

        <li>
          <strong>User-plane GTP-U path establishment</strong>: The user-plane GTP-U path for the PDU session
          is constructed through N3 (RAN ↔ UPF) and N6 (UPF ↔ DN).
        </li>
      </ol>

      <p>
        Afterward, the UE’s data packets are forwarded along this PDU session. A single UE may have multiple
        PDU sessions simultaneously, each corresponding to a different service or network.
      </p>

      <Callout type="Tip">
        <p>
          Establishing a PDU session is essentially about creating a logical connection from the UE to a DN!
        </p>
      </Callout>

      <H3 id="253-handover-concept">2.5.3 Handover Concept</H3>

      <p>
        Handover refers to the process by which a UE moves from one base station to another without
        interrupting the ongoing connection as it travels.
      </p>

      <p>At this level, it is sufficient to understand two key aspects:</p>

      <ul>
        <li>
          <p>
            <strong>Control-plane relocation</strong>: The system updates the UE’s location information so
            that the core network knows which RAN the UE is currently connected through.
          </p>
        </li>

        <li>
          <p>
            <strong>User-plane path switching</strong>: To ensure that packets continue to reach the UE, the
            forwarding path is switched from the old gNB to the new gNB. In some cases, the user-plane path at
            the UPF may also need to be updated.
          </p>
        </li>
      </ul>

      <H2 id="26-qos-flows-and-5qi-differences-between-5g-and-4g-qos-models">
        2.6 QoS Flows and 5QI: Differences Between 5G and 4G QoS Models
      </H2>

      <p>
        QoS (Quality of Service) is a fundamental topic in mobile networks. In 4G, QoS is commonly discussed
        in terms of “bearer.” In 5G, however, the <strong>QoS flow</strong> becomes the more central concept.
      </p>

      <H3 id="261-4g-bearer-vs-5g-qos-flow">2.6.1 4G Bearer vs 5G QoS Flow</H3>

      <ul>
        <li>
          In <strong>4G</strong>, an EPS bearer typically corresponds to a single set of QoS parameters. The
          UE and the core network establish or modify bearers to support specific services.
        </li>

        <li>
          In <strong>5G</strong>, a PDU session acts as a “primary tunnel,” and{' '}
          <strong>multiple QoS flows can be associated with a single PDU session</strong>, each with its own
          QoS characteristics.
        </li>
      </ul>

      <Callout type="Note">
        <p>What does this mean in practice?</p>

        <p>
          Within the same PDU session, different types of traffic can be mapped to different QoS flows. For
          example:
        </p>

        <ul>
          <li>
            A single UE may use one PDU session to carry both general Internet traffic and real-time voice
            traffic.
          </li>

          <li>
            The network can assign higher priority and lower latency to voice traffic, while applying more
            relaxed QoS settings to best-effort data traffic.
          </li>
        </ul>
      </Callout>

      <H3 id="262-flow-level-qos-qfi5qigbr-non-gbrmbr">2.6.2 Flow-level QoS: QFI、5QI、GBR / Non-GBR、MBR</H3>

      <p>
        In 5G, each QoS flow is associated with several key attributes (which will be discussed in more detail
        later in this book). Here, we first introduce a few essential terms:
      </p>

      <ul>
        <li>
          <p>
            <strong>QFI (QoS Flow Identifier)</strong>: An identifier used to uniquely distinguish a QoS flow.
          </p>
        </li>

        <li>
          <p>
            <strong>5QI (5G QoS Identifier)</strong>: 5QI defines the QoS characteristics associated with a
            QoS flow.
          </p>

          <ul>
            <li>Latency requirements</li>

            <li>Priority level</li>

            <li>Packet loss tolerance</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>GBR / Non-GBR</strong>:
          </p>

          <ul>
            <li>GBR (Guaranteed Bit Rate): Ensures that a minimum bit rate is guaranteed for the flow.</li>

            <li>
              Non-GBR: Does not guarantee a specific bit rate, and most general data services fall into this
              category.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>MBR (Maximum Bit Rate)</strong>:
          </p>

          <ul>
            <li>
              As the name suggests, this defines “the maximum bandwidth,” and it is often used in conjunction
              with GBR.
            </li>

            <li>
              Put simply:{' '}
              <strong>
                GBR specifies “at least this much bandwidth,” while MBR specifies “no more than this much
                bandwidth.”
              </strong>
            </li>

            <li>
              By enforcing MBR, the system prevents a single flow from consuming excessive resources when
              capacity is abundant, thereby preventing other users or services from being impacted.
            </li>
          </ul>
        </li>
      </ul>

      <p>
        Through this design, 5G can flexibly support diverse service scenarios such as eMBB, URLLC, and mMTC.
        Even within a single PDU session, different types of traffic can be treated with different QoS levels.
      </p>

      <H2 id="27-5g-security-introduction">2.7 5G Security Introduction</H2>

      <p>
        Security is a fundamental aspect of 5G design. However, this chapter does not dive into cryptographic
        algorithms or mathematical details. Instead, we introduce a few key concepts to help you build a first
        impression of the 5G security mechanisms.
      </p>

      <H3 id="271-5g-aka-authentication-and-key-agreement">
        2.7.1 5G AKA (Authentication and Key Agreement)
      </H3>

      <p>5G inherits and extends the AKA framework used in previous generations:</p>

      <ul>
        <li>
          It verifies the identities of both the UE and the network through a challenge-response mechanism.
        </li>

        <li>
          At the same time, it derives cryptographic keys that are later used to protect signaling and data.
        </li>
      </ul>

      <p>
        You can think of this process as: “both sides first confirm that I really am who I claim to be and
        that you really are who you claim to be, and then jointly decide which keys will be used to lock the
        door.”
      </p>

      <H3 id="272-suci-supi-privacy-protection">2.7.2 SUCI / SUPI: Privacy Protection</H3>

      <p>To better protect user privacy, 5G introduces the following identifiers:</p>

      <ul>
        <li>
          <p>
            <strong>SUPI (Subscription Permanent Identifier)</strong>: Represents the user’s permanent
            identity, similar to a “real identity” (e.g., corresponding to the IMSI).
          </p>
        </li>

        <li>
          <p>
            <strong>SUCI (Subscription Concealed Identifier)</strong>: It is an encrypted, privacy-protected
            identifier transmitted over the air interface, thereby preventing direct exposure of the user’s
            permanent identity even under radio eavesdropping. As a result, even if an attacker eavesdrops on
            the radio interface, it is difficult to directly reveal the user’s true identity.
          </p>
        </li>
      </ul>

      <H2 id="28-chapter-summary">2.8 Chapter Summary</H2>

      <p>
        In this chapter, we took a bird’s-eye view of the 5G system and core network from a 3GPP perspective:
      </p>

      <ul>
        <li>
          Understood the <strong>role of 3GPP</strong> and the division of responsibilities among SA, RAN, and
          CT in 5G standardization
        </li>

        <li>
          Clarified the roles of <strong>23.501 / 23.502</strong> in defining architecture, procedures, and
          policy
        </li>

        <li>
          Examined the overall structure of <strong>5GS = 5GC + NR</strong>, as well as the high-level
          relationship between UE, RAN, 5GC, and DN.
        </li>

        <li>
          Established a foundational understanding of{' '}
          <strong>
            the separation between the control plane (N1 / N2 / N4 / Nn) and the user plane (N3 / N6)
          </strong>
        </li>

        <li>
          Gained an initial understanding of the <strong>Service-Based Architecture (SBA)</strong> and the
          role of the Service-Based Interface (SBI)
        </li>

        <li>
          Followed the high-level flow of key procedures, including Registration, PDU Session establishment,
          and Handover
        </li>

        <li>
          Compared the <strong>5G QoS Flow / 5QI</strong> model with the 4G bearer-based QoS model
        </li>

        <li>
          Formed a first impression of <strong>basic 5G security concepts</strong>, including AKA, SUCI/SUPI,
          and security mode procedures
        </li>
      </ul>

      <p>
        In the following chapters, we will build on the 5G architecture by analyzing the open-source project
        free5GC, and gradually break down the roles and internal procedures of individual network functions
        (such as the AMF, SMF, and UPF). This will take you from “understanding the overall map” to
        “understanding what happens along each individual path.”
      </p>
    </>
  )
}
