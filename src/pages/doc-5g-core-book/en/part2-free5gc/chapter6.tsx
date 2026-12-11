import { A, Callout, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part2/sbi.png'

export const title = 'Chapter 6: Other Network Functions'

export default function Page() {
  return (
    <>
      <h1 id="chapter-6-other-network-functions">Chapter 6: Other Network Functions</h1>

      <p>
        <Img src={img0} alt="sbi" />
      </p>

      <p>
        In Chapters 4 and 5, we explored the three most fundamental 5G core network components: AMF / SMF /
        UPF. In this chapter, we will move on to introduce other network functions that are relatively simpler
        in functionality but still play important roles. This book does not aim to exhaustively describe every
        function within each network component. Instead, by focusing on their primary responsibilities, we
        help readers understand the roles these components play within the overall 5G system.
      </p>

      <H2 id="61-ausf">6.1 AUSF</H2>

      <p>
        AUSF (Authentication Server Function) is the core network function in the 5GC responsible for{' '}
        <strong>user authentication</strong>. When a UE initiates the registration procedure, the AMF forwards
        relevant identity information such as the SUCI and SUPI to the AUSF. The AUSF then works together with
        the UDM to complete authentication procedures such as 5G-AKA or EAP-AKA′, based on the user’s
        authentication vectors and key material.
      </p>

      <p>In the free5GC implementation, the AUSF is mainly responsible for:</p>

      <ul>
        <li>
          Receiving authentication requests from the AMF and selecting an appropriate authentication method
        </li>

        <li>Querying the UDM and generating authentication vectors (AVs)</li>

        <li>
          Verifying whether the authentication response returned by the UE is valid and generating the
          security context information required for subsequent procedures
        </li>
      </ul>

      <p>
        You can think of the AUSF as a backend service “dedicated to verifying identities and credentials,”
        while the AMF acts as the front desk that brings the UE in for verification.
      </p>

      <Callout type="Note">
        <p>
          5G-AKA (Authentication and Key Agreement) is a mechanism used to authenticate the UE and to derive
          and distribute shared keys between the UE and the 5G operator.
        </p>
      </Callout>

      <H2 id="62-chf">6.2 CHF</H2>

      <p>
        CHF (Charging Function) is responsible for <strong>charging logic and usage accounting</strong>. It
        typically works together with network functions such as the SMF and UPF in the 5GC to record usage and
        events for different services and slices. In many implementations, the CHF integrates with existing
        billing systems or databases and provides interfaces for both online charging and offline charging.
      </p>

      <p>In the free5GC architecture, the CHF is relatively simplified and is mainly used to:</p>

      <ul>
        <li>Receive usage information reported by the SMF / UPF via URRs</li>

        <li>
          Record and export usage data on an event basis, making it easier to perform further analysis or
          integrate with external systems
        </li>
      </ul>

      <p>
        Although this book does not dive deeply into the implementation of every charging scenario,
        understanding the role of the CHF helps clarify where usage statistics ultimately go when you study
        PDU sessions and URR configurations.
      </p>

      <H2 id="63-nef">6.3 NEF</H2>

      <p>
        NEF (Network Exposure Function) is a network function that{' '}
        <strong>“exposes 5G core capabilities as APIs to external parties.”</strong> Its main goal is to allow
        third-party applications or enterprise systems to access certain 5GC capabilities in a secure and
        controlled manner, such as:
      </p>

      <ul>
        <li>Querying or subscribing to specific events (for example changes in UE status or location)</li>

        <li>Adjusting certain policies or service behaviors through controlled interfaces</li>
      </ul>

      <p>
        In free5GC, the NEF implementation is more simplified compared to commercial systems, but it provides
        a valuable framework for understanding how 5G transforms a “traditional telecom network” into “a set
        of services that can be invoked by applications.” For readers interested in integrating the 5G core
        with their own systems, the NEF serves as an important conceptual entry point.
      </p>

      <H2 id="64-nrf">6.4 NRF</H2>

      <p>
        NRF (Network Repository Function) is the <strong>“service registration and directory service”</strong>{' '}
        of the 5GC Service-Based Architecture (SBA). All network functions (including AMF, SMF, UPF, PCF, and
        AUSF) register their service types, addresses, and statuses with the NRF at startup. When a NF needs
        to invoke another NF, it first queries the NRF to discover available service instances.
      </p>

      <p>In free5GC, the NRF mainly handles:</p>

      <ul>
        <li>Receiving and maintaining registration information for all network functions</li>

        <li>
          Providing service discovery capabilities so that network functions can communicate using service
          names rather than hard-coded IP addresses
        </li>
      </ul>

      <p>
        If you think of the 5GC as a microservices system, the NRF plays a role similar to a “service registry
        combined with a lightweight service directory,” and it is one of the key components that enables the
        SBA to function smoothly.
      </p>

      <Callout type="Note">
        <p>
          For example, when the AMF initiates a PDU session establishment request to the SMF, the high-level
          flow is as follows:
        </p>

        <ol>
          <li>The SMF registers its address and services with the NRF during startup</li>

          <li>The NRF receives the SMF registration information</li>

          <li>The AMF receives a PDU session establishment request from the UE</li>

          <li>The AMF queries the NRF for the SMF address and a JWT authentication token</li>

          <li>The AMF uses the obtained address and JWT to formally send the request to the SMF</li>
        </ol>
      </Callout>

      <H2 id="65-nssf">6.5 NSSF</H2>

      <p>
        NSSF (Network Slice Selection Function) is responsible for{' '}
        <strong>assisting in the selection of appropriate network slices</strong>. When a UE registers or
        establishes a PDU session, the AMF and SMF determine which slice the UE should be associated with
        based on subscription information, service requirements, and network configuration. During this
        process, the NSSF provides recommendations and decision support.
      </p>

      <p>
        In the free5GC implementation, the NSSF logic is also relatively simplified, but the overall concept
        is preserved:
      </p>

      <ul>
        <li>
          Determining which slices are available based on the UE’s requested S-NSSAI and subscription data
        </li>

        <li>Assisting the AMF and SMF in slice selection and corresponding network function routing</li>
      </ul>

      <p>
        For readers dealing with multi-tenant or enterprise private network scenarios, understanding the role
        of the NSSF helps in designing architectures where “a single 5GC instance can serve multiple customers
        and service types.”
      </p>

      <Callout type="Note">
        <p>
          S-NSSAI (Single Network Slice Selection Assistance Information) logically consists of two fields:
        </p>

        <ol>
          <li>
            <strong>ST (Slice / Service Type)</strong>: Indicates “the general category of the slice,” such as
            eMBB, URLLC, or mMTC. In 3GPP specifications, this is typically represented by an 8-bit value (for
            example 1 for eMBB, 2 for URLLC, and 3 for mMTC). Operators may also define additional values for
            specific service categories.
          </li>

          <li>
            <strong>SD / SSD (Slice Differentiator)</strong>: Used to further distinguish different slice
            instances under “the same type of ST.” The standardized 3GPP term is SD (24 bits), although some
            implementations or documents refer to it as SSD. In this book, SSD is used consistently when
            describing the concept. Through the SSD, operators can create multiple logically isolated slices
            under the same ST, such as multiple enterprise private networks.
          </li>
        </ol>
      </Callout>

      <H2 id="66-pcf">6.6 PCF</H2>

      <p>
        PCF (Policy Control Function) is the <strong>“policy decision hub”</strong> of the 5GC, responsible
        for managing and providing policies related to QoS, access control, routing selection, and charging.
        When the SMF, AMF, or other network functions need to decide “how much bandwidth a flow should
        receive, whether access to a specific DNN should be allowed, or which charging scheme should be
        applied,” they typically request policy decisions from the PCF via the SBI.
      </p>

      <p>In free5GC, the PCF:</p>

      <ul>
        <li>
          Stores a relatively simplified set of policies and QoS configurations (such as default QoS profiles
          for specific DNNs or slices)
        </li>

        <li>
          Responds to queries from the SMF / AMF by returning the corresponding policy results (such as QoS
          profiles or policy rules)
        </li>
      </ul>

      <p>
        You can think of the PCF as “the rule database and decision service of the entire 5GC.” Many of the
        PDR / FAR / QER / URR rules introduced in Chapter 5 are defined or influenced here and are then
        translated by the SMF into rules that can be directly executed by the UPF.
      </p>

      <H2 id="67-udm">6.7 UDM</H2>

      <p>
        UDM (Unified Data Management) is the primary{' '}
        <strong>management center for user subscription data and certain state information</strong> in the
        5GC. It roughly inherits the role of the HSS from the 4G era but is redesigned in 5G to better align
        with the SBA and cloud-native architectures.
      </p>

      <p>The main responsibilities of the UDM include:</p>

      <ul>
        <li>
          Storing and providing basic user information (such as SUPI, service entitlements, and roaming
          permissions)
        </li>

        <li>
          Working with the AUSF to provide keys and authentication vector information required for
          authentication
        </li>

        <li>
          Providing subscription-related query services to network functions such as the AMF and SMF (for
          example available slices and allowed DNNs)
        </li>
      </ul>

      <p>
        In free5GC, the UDM is often used together with a database (such as MongoDB). You will interact with
        it frequently during deployment and testing, especially when modifying user data or experimenting with
        different policy combinations.
      </p>

      <H2 id="68-udr">6.8 UDR</H2>

      <p>
        UDR (Unified Data Repository) can be viewed as a{' '}
        <strong>general-purpose data storage layer within the 5GC</strong>, used to store various types of
        data managed by different NFs, such as subscription data, policy information, or application-related
        data. NFs like the UDM and PCF can persist their data in the UDR and access it through standardized
        interfaces.
      </p>

      <p>
        In some implementations, the UDM is considered “a logical user data management service,” while the
        actual data resides in the UDR. Similarly, the PCF can use the UDR to store policy configurations. For
        readers, it is sufficient to remember that the UDR primarily addresses “how data is centrally stored
        and accessed,” rather than directly participating in signaling procedures.
      </p>

      <Callout type="Caution">
        <p>It is easy to confuse the UDM and the UDR. A simple way to distinguish them is:</p>

        <ul>
          <li>
            <strong>UDM is “a service that thinks”</strong>: it provides APIs and implements 5GC logic related
            to user data and authentication (such as who is allowed to use the network, how authentication is
            performed, and which slices / DNNs are permitted).
          </li>

          <li>
            <strong>UDR is “a database that stores data”</strong>: it focuses on unified storage for data from
            various network functions (including data used by the UDM) and does not itself handle 5GC
            signaling procedures or decision logic.
          </li>
        </ul>
      </Callout>

      <H2 id="69-web-console">6.9 Web Console</H2>

      <p>
        According to 3GPP specifications, a 5G system should provide a unified OAM (Operations,
        Administration, and Maintenance) interface that allows operators to manage user data, monitor network
        status, and collect various statistics and charging information. free5GC does not implement a complete
        OAM platform that complies with all standards, but it provides a practical{' '}
        <strong>Web Console</strong> as a lightweight OAM solution.
      </p>

      <p>In the free5GC implementation, this Web Console mainly offers two categories of functionality:</p>

      <ul>
        <li>
          <p>
            <strong>Data management and configuration</strong>: Directly operating on the backend MongoDB
            through a frontend interface, including:
          </p>

          <ul>
            <li>Adding, deleting, or modifying UE (user) data and related subscription settings</li>

            <li>
              Managing static configurations related to user such as slices (S-NSSAI), DNNs, and policies
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Status monitoring and report export</strong>: While the core network is running, the Web
            Console and its backend components can:
          </p>

          <ul>
            <li>
              Collect and export UE usage and charging-related reports by establishing FTP or other types of
              connections with the CHF, enabling further analysis or integration with external systems.
            </li>
          </ul>
        </li>
      </ul>

      <p>
        For readers who are learning or experimenting with free5GC, the key point of the Web Console lies in
        providing an intuitive graphical interface that makes it easier to manage user and policy data in
        MongoDB and to observe the statistics and charging information generated during actual system
        operation.
      </p>

      <Callout type="Note">
        <p>
          The fields displayed in the Web Console and their meanings will be explained in detail in{' '}
          <A href="/doc-5g-core-book/en/part4-free-ran-ue/chapter11/">Chapter 11</A>.
        </p>
      </Callout>

      <H2 id="610-chapter-summary">6.10 Chapter Summary</H2>

      <p>
        This chapter briefly introduced AUSF, CHF, NEF, NRF, NSSF, PCF, UDM, UDR, and the free5GC Web Console.
        Although these components do not directly participate in every signaling exchange or data path in the
        same way as the AMF / SMF / UPF, they each play critical roles in areas such as authentication,
        security, policy, charging, slice selection, and data management. Understanding their responsibilities
        and interactions will help you move beyond focusing only on the “main NFs” and instead view the entire
        5GC as a complete and extensible system when reading code or designing experimental topologies.
      </p>
    </>
  )
}
