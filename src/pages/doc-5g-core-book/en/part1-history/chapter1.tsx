import { H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part1/epc.png'

export const title = 'Chapter 1: From 4G to 5G — Evolution of Core Network Architecture'

export default function Page() {
  return (
    <>
      <h1 id="chapter-1-from-4g-to-5g-evolution-of-core-network-architecture">
        Chapter 1: From 4G to 5G — Evolution of Core Network Architecture
      </h1>

      <H2 id="11-what-is-core-network-cn">1.1 What is core network (CN)?</H2>

      <p>
        We can think of the core network as “the brain of a telecommunications system.” It is responsible for
        making decisions and coordinating actions between user equipment (smartphones, UE) and the external
        world (e.g., the Internet, enterprise private networks, and other operators’ networks). When a phone
        powers on, registers, accesses the Internet, makes a call, or uses apps, most of the key control logic
        behind these actions is handled by the core network.
      </p>

      <p>The functions of the core network can be broadly grouped into several aspects:</p>

      <ol>
        <li>
          <p>
            <strong>User Registration</strong>
          </p>

          <p>
            The core network identifies “who you are” and checks a set of subscriber-related conditions. For
            example, whether you are a legitimate subscriber, whether your phone number is valid, whether
            there are unpaid bills, and whether roaming is permitted, among others. In 4G/5G systems, this
            typically involves <strong>authentication</strong>, <strong>registration/attach</strong>, and{' '}
            <strong>session/context</strong> for each subscriber.
          </p>
        </li>

        <li>
          <p>
            <strong>Resource Management</strong>
          </p>

          <p>
            When a user starts transmitting data (e.g., watching YouTube or joining a Teams meeting) or sets
            up a voice call, the core network allocates appropriate resources for the traffic. The Core
            Network is responsible for:
          </p>

          <ul>
            <li>Establishing and releasing EPS bearers (4G) / PDU sessions (5G)</li>

            <li>
              Configuring Quality of Service (QoS) parameters (e.g., latency, priority, and guaranteed bit
              rate)
            </li>

            <li>
              Coordinating radio resource usage with the RAN (e.g., determining which users receive higher
              priority)
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Traffic Routing</strong>
          </p>

          <p>The core network determines “where packets should go”. For example:</p>

          <ul>
            <li>Which P-GW (4G) / UPF (5G) Internet traffic should be forwarded to</li>

            <li>
              Whether specific services (e.g., VoLTE, VoNR, IMS) should be delivered to dedicated application
              servers
            </li>
          </ul>

          <p>
            In 5G architecture, this also involves designs such as the{' '}
            <strong>uplink classifier (UL CL)</strong> and <strong>traffic steering</strong>.
          </p>
        </li>

        <li>
          <p>
            <strong>Charging</strong>
          </p>

          <p>
            Telecom operators need to know how much data each user consumes, how long calls last, and whether
            certain value-added services are used, in order to perform charging and settlement. The core
            network:
          </p>

          <ul>
            <li>Collecting usage information (traffic, time, events)</li>

            <li>Generating charging records</li>

            <li>Interacting with charging systems to support online and offline charging</li>
          </ul>
        </li>
      </ol>

      <p>
        In summary, the core network serves the same essential purpose across 2G through 5G: it{' '}
        <strong>“identifies subscribers, allocates resources, determines traffic routing,”</strong> and{' '}
        <strong>charging</strong>. The difference across generations lies in the continuous evolution of
        protocols, interfaces, and functional decomposition, which allow the core network to support more
        diverse services, finer-grained QoS, and significantly higher levels of flexibility and
        programmability.
      </p>

      <H2 id="12-4g-evolved-packet-core-epc">1.2 4G Evolved Packet Core (EPC)</H2>

      <H3 id="121-epc-architecture-overview">1.2.1 EPC Architecture Overview</H3>

      <p>
        In 4G systems, the EPC (Evolved Packet Core) serves as the central component that connects the radio
        access network (eNodeB) with external networks such as the Internet and enterprise private networks.
        The EPC consists of several key network functions, including the HSS, MME, S-GW, P-GW, and the eNodeB,
        and we are going to introduce them in the following content.
      </p>

      <p>
        <Img src={img0} alt="epc" />
      </p>

      <ul>
        <li>
          <p>HSS (Home Subscriber Server)</p>

          <ul>
            <li>
              Storing subscriber information, such as IMSI, MSISDN, Service Permissions, and roaming
              permissions.
            </li>

            <li>Maintaining authentication keys and security parameters used during UE authentication.</li>

            <li>
              Providing subscription and roaming information to the MME to support mobility and access control
              decisions.
            </li>
          </ul>
        </li>

        <li>
          <p>MME (Mobility Management Entity)</p>

          <ul>
            <li>Handling UE attach and detach procedures.</li>

            <li>Managing mobility, including tracking the UE’s serving eNodeB and coordinating handovers.</li>

            <li>
              Authenticating subscribers through interaction with the HSS and determining whether network
              access is permitted.
            </li>

            <li>
              Coordinating with the S-GW / P-GW during data bearer establishment to create the appropriate EPS
              bearers.
            </li>
          </ul>
        </li>

        <li>
          <p>S-GW (Serving Gateway)</p>

          <ul>
            <li>Forwarding user-plane traffic between the eNodeB and the P-GW</li>

            <li>
              Serving as a stable mobility anchor during inter-eNodeB or inter-area mobility, reducing the
              need for frequent path re-establishment.
            </li>

            <li>
              Supporting partial charging and traffic accounting functions for downstream billing systems.
            </li>
          </ul>
        </li>

        <li>
          <p>P-GW (Packet Data Network Gateway)</p>

          <ul>
            <li>
              Assigning IP addresses to UEs to enable communication with the Internet or enterprise private
              networks.
            </li>

            <li>
              Enforcing policy and charging control in coordination with the PCRF, including bandwidth
              limitations, service blocking or allowance, and traffic shaping.
            </li>

            <li>
              Usually for enterprise private network, IMS system and entry for every application server.
            </li>
          </ul>
        </li>

        <li>
          <p>eNodeB (Evolved Node B)</p>

          <ul>
            <li>The eNodeB represents the 4G base station</li>

            <li>Managing radio resources, including scheduling, modulation and coding, and power control.</li>

            <li>
              Converting radio signals from the UE into IP packets and forwarding them to the S-GW via the
              S1-U interface.
            </li>

            <li>
              Signaling with the MME over the S1-MME interface, including RRC connections, attach procedures,
              and tracking area updates (TAU).
            </li>

            <li>
              Supporting the X2 interface between neighboring eNodeBs for handover coordination and load
              balancing.
            </li>
          </ul>
        </li>
      </ul>

      <H3 id="122-limitations-of-2g3g4g-core-networks">1.2.2 Limitations of 2G/3G/4G Core Networks</H3>

      <p>
        Although 2G, 3G, and 4G core networks successfully support voice, messaging, and mobile broadband
        services, their architectures and functional capabilities exhibit several fundamental limitations.
        These constraints make it difficult for legacy core networks to meet the{' '}
        <strong>high flexibility</strong>, <strong>high efficiency</strong>, and{' '}
        <strong>service diversity requirements</strong> targeted by 5G.
      </p>

      <ul>
        <li>
          <p>Closed Architecture and Tightly Coupled Network Functions</p>

          <ul>
            <li>
              Core functions are implemented within a small number of large network functions (e.g., SGSN/GGSN
              or MME/S-GW/P-GW), resulting in tight coupling between components.
            </li>

            <li>
              Introducing new features or optimizing data paths is often constrained by vendor-specific
              implementations and rigid interfaces, limiting architectural flexibility.
            </li>
          </ul>
        </li>

        <li>
          <p>Incomplete Separation of Control and User Planes</p>

          <ul>
            <li>
              Although 4G EPC introduces a logical separation between the control plane (MME) and the user
              plane (S-GW/P-GW), implementation and deployment often remain based on “integrated appliance”
              style.
            </li>

            <li>
              This limits support for advanced scenarios such as centralized control, distributed traffic
              breakout, and mobile edge computing (MEC)
            </li>
          </ul>
        </li>

        <li>
          <p>Limited Service Diversity and QoS Flexibility</p>

          <ul>
            <li>
              Legacy core networks primarily support mobile broadband and traditional voice and messaging
              services, with insufficient native support for IoT, ultra-reliable low-latency communications
              (URLLC), and vertical industry private network scenarios.
            </li>

            <li>
              While QoS differentiation exists, fine-grained and programmable policy control for different
              services and enterprise customers is difficult to achieve
            </li>
          </ul>
        </li>

        <li>
          <p>Hardware-Constrained Scalability and Deployment Pattern</p>

          <ul>
            <li>
              Legacy core networks are commonly deployed on dedicated hardware or virtual machines, favoring
              vertical scaling (scale-up) over horizontal scaling (scale-out).
            </li>

            <li>
              This makes it difficult to rapidly adapt to traffic surges or temporary events (e.g., concerts
              or large sporting events), and limits the feasibility of “elastic, on-demand” cloud-native
              deployments.
            </li>
          </ul>
        </li>

        <li>
          <p>Insufficient Support for Cloud-Native Design and Network Slicing</p>

          <ul>
            <li>
              The design of 2G / 3G / 4G core networks assumes a single shared network serving all users,
              rather than a “multi-tenant, multi-slice environment.”
            </li>

            <li>
              Customizing core network behavior or allocating isolated resource slices for different
              enterprises or industries is costly, inflexible, and difficult to automate.
            </li>
          </ul>
        </li>
      </ul>

      <p>
        As a result of the limitations described above, when mobile networks evolved from a “single,
        best-effort public service” toward “diverse vertical and industry-specific use cases,” existing
        2G/3G/4G core network architectures increasingly struggled to meet these demands. This evolution
        became a key motivation for the redesign of the 5G Core (5GC) and the introduction of service-based
        architecture (SBA), cloud-native principles, and network slicing.
      </p>

      <H2 id="13-requirements-and-design-principles-of-the-5g-core-5gc">
        1.3 Requirements and Design Principles of the 5G Core (5GC)
      </H2>

      <H3 id="131-requirements-of-the-5g-core-network">1.3.1 Requirements of the 5G Core Network</H3>

      <p>
        5G is not simply a “faster version” of 4G. Instead, it is designed to simultaneously support three
        fundamentally different service categories, which directly shape the architectural design of the 5G
        Core (5GC).
      </p>

      <ul>
        <li>
          <p>
            <strong>eMBB (enhanced Mobile Broadband)</strong>
          </p>

          <p>
            The primary objective of eMBB is to deliver “higher data rates and significantly increased
            capacity,” enabling applications such as 4K/8K video streaming, AR/VR, and cloud gaming.
          </p>

          <p>
            From a core network perspective, this requires the ability to handle large volumes of
            high-bandwidth traffic while maintaining stable QoS (e.g., throughput, latency, and packet loss
            performance) under heavy load conditions.
          </p>
        </li>

        <li>
          <p>
            <strong>URLLC (Ultra-Reliable Low Latency Communications)</strong>
          </p>

          <p>
            Targets use cases such as autonomous driving, remote surgery, and industrial control systems,
            which demand “millisecond-level or even sub-millisecond latency” combined with extremely high
            reliability.
          </p>

          <p>
            To meet these requirements, the core network must minimize end-to-end data paths and support the
            placement of user plane functions closer to the network edge (MEC), while also providing
            fine-grained prioritization and enhanced protection mechanisms.
          </p>
        </li>

        <li>
          <p>
            <strong>mMTC (massive Machine Type Communications)</strong>
          </p>

          <p>
            mMTC addresses scenarios involving massive numbers of IoT devices, such as smart meters, sensors,
            and wearable devices. Although each device typically generates low traffic volumes, the “device
            density is extremely high.”
          </p>

          <p>
            The core network must therefore support high-density device registration, low-cost connectivity,
            and connection models optimized for long idle periods and intermittent data transmission (e.g.,
            energy-efficient and power-saving mechanisms introduced in 5G).
          </p>
        </li>
      </ul>

      <p>
        Beyond these three service categories,{' '}
        <strong>the rapid proliferation of diverse IoT and vertical industry services</strong> has introduced
        new requirements for the 5G Core (5GC):
      </p>

      <ul>
        <li>
          Different enterprises / industries (e.g., manufacturing, autonomous vehicles, healthcare) exhibit
          highly diverse requirements in terms of security, isolation, latency, and reliability
        </li>

        <li>
          The traditional “one network serving all users” model is no longer sufficient; the network must
          support rapid creation of customized network slices and policies tailored to specific customers and
          applications
        </li>

        <li>
          The core network must integrate more seamlessly with IT / Cloud environments, enabling automated
          deployment, elastic scaling, and DevOps-oriented operational models
        </li>
      </ul>

      <p>
        Together, these requirements drive the evolution of the 5G Core from “traditional telecom
        appliance-based systems” toward a “cloud-native, service-based architecture.”
      </p>

      <H3 id="132-design-principles-of-the-5g-core-network">
        1.3.2 Design Principles of the 5G Core Network
      </H3>

      <p>
        To meet the requirements described above, 3GPP defined several fundamental design principles when
        specifying the 5GC, which can be broadly summarized into three key directions:
      </p>

      <ul>
        <li>
          <p>
            <strong>Introduction of SBA (Service-Based Architecture)</strong>
          </p>

          <p>
            The 5GC is no longer centered around a “single, monolithic network function.” Instead, core
            functionalities are decomposed into multiple network functions (NFs), such as the AMF, SMF, UPF,
            UDM, and PCF, which interact with each other through <strong>HTTP + JSON / REST-style</strong>{' '}
            interfaces.
          </p>

          <p>
            Each NF exposes clearly defined services, and other NFs can discover and invoke these services by
            name. This design:
          </p>

          <ul>
            <li>Enables independent development, upgrade, and scaling of network functions</li>

            <li>
              Facilitates the adoption of microservices and containerization technologies (e.g., Kubernetes)
            </li>

            <li>
              Brings telecom network architecture closer to conventional IT and cloud system design paradigms
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Support for CUPS (Control and User Plane Separation)</strong>
          </p>

          <p>
            Although CUPS was already introduced in the 4G EPC, the separation between the control plane
            (e.g., AMF, SMF) and the user plane (UPF) is more thoroughly realized in the 5GC.
          </p>

          <p>As a result:</p>

          <ul>
            <li>
              The control plane can be centrally deployed, enabling unified management of control logic and
              policies
            </li>

            <li>
              User plane (UPF) can be flexibly distributed toward the network edge or across different
              geographic locations, shortening data paths and reducing latency
            </li>

            <li>
              Control plane and user plane resources can be independently scaled in or out based on traffic
              characteristics and service requirements
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Cloud-Native Design and Network Slicing</strong>
          </p>

          <p>
            From the outset, the 5GC is designed to operate in cloud environments, with support for
            containerization, microservices, and automated orchestration.
          </p>

          <p>
            Building on this foundation, the 5GC introduces the concept of <strong>Network Slicing</strong>,
            whereby multiple end-to-end logical “virtual networks” are created on top of a shared physical
            infrastructure. Each network slice can have:
          </p>

          <ul>
            <li>Different combinations and configurations of network functions</li>

            <li>Distinct QoS policies, security levels, and management logic</li>

            <li>
              Alignment with specific customers or industry scenarios (e.g., one slice dedicated to mMTC and
              another to URLLC-based industrial control)
            </li>
          </ul>
        </li>
      </ul>

      <p>
        Through the adoption of SBA, CUPS, and cloud-native network slicing, the 5G core network represents a
        significant evolution from previous generations. It transitions from a “single-purpose, inflexible
        telecom core network” toward a{' '}
        <strong>
          “programmable, sliceable, and highly customizable general-purpose digital infrastructure,”
        </strong>{' '}
        allowing for further innovative applications.
      </p>

      <H2 id="14-chapter-summary">1.4 Chapter Summary</H2>

      <p>
        This chapter begins by addressing the question of “what the core network is” and explaining its role
        in mobile communication systems. The core network functions as the “brain” of the network, responsible
        for subscriber authentication, resource allocation and management, traffic routing decisions, and
        support for charging and accounting. Then the chapter reviews the overall architecture of the 4G EPC
        and the responsibilities of its key network functions, including the HSS, MME, S-GW, P-GW, and eNodeB.
        It also highlights the major limitations of 2G/3G/4G core networks, such as closed architectures,
        incomplete separation of control and user planes, limited service diversity, and constraints in areas
        such as scalability and cloud-native capabilities.
      </p>

      <p>
        Building on this background, the chapter summarizes the motivations and design principles behind the
        emergence of the 5G Core (5GC). To support diverse service scenarios such as <strong>eMBB</strong>,{' '}
        <strong>URLLC</strong>, and <strong>mMTC</strong>, as well as the differentiated requirements of
        vertical industries and enterprise private networks, the 5GC adopts a service-based architecture
        (SBA), a more thorough separation of CUPS, and cloud-native design with network slicing. These design
        choices enable the core network to evolve from a traditional, closed telecom system into a
        programmable and highly customizable digital infrastructure. In the following chapters, this
        historical context serves as the foundation for a more systematic introduction to the functions and
        architecture of the 5G core network from a 3GPP perspective.
      </p>
    </>
  )
}
