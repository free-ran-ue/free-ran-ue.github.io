import { A, Callout, CodeBlock, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part2/sbi.png'

export const title = 'Chapter 3: free5GC Overall Architecture and Module Introduction'

export default function Page() {
  return (
    <>
      <h1 id="chapter-3-free5gc-overall-architecture-and-module-introduction">
        Chapter 3: free5GC Overall Architecture and Module Introduction
      </h1>

      <H2 id="31-what-is-free5gc">3.1 What Is free5GC?</H2>

      <p>
        free5GC is an open-source 5G Core project primarily aimed at{' '}
        <strong>education, research, and Proof of Concept (PoC)</strong> use cases. It implements both the
        control plane and user plane functions of the 5G Core network, mainly based on 3GPP Release 15 (now
        upgraded to Release 17), enabling developers to quickly build a functional 5G core network testbed on
        general-purpose servers, virtual machines, or containerized environments.
      </p>

      <p>
        Compared to commercial 5G core network products, free5GC places greater emphasis on{' '}
        <strong>readability, modifiability, and ease of deployment</strong>. As a result, it is particularly
        suitable for:
      </p>

      <ul>
        <li>Academic or enterprise-internal 5G research and teaching</li>

        <li>Validating new protocols, algorithms, or architectural concepts</li>

        <li>Conducting end-to-end (E2E) experiments in combination with open-source RAN and UE</li>
      </ul>

      <p>
        On the other hand, free5GC does not aim to fully cover all 3GPP features, nor does it provide
        carrier-grade HA or scalability designs. Therefore, it is{' '}
        <strong>not recommended for direct use in commercial production environments</strong>. In the
        following chapters, we will approach free5GC more from the perspective of “understanding 5GC
        architecture and programming,” rather than treating it as a black box to operate.
      </p>

      <p>
        Among the current open-source 5GC projects, free5GC is not the only option—there are several other
        open-source 5G core network projects as well. In comparison, free5GC:
      </p>

      <ul>
        <li>
          Is developed in Go, a language that is relatively easy to learn and offers strong concurrency
          support
        </li>

        <li>
          Fully adheres to the 3GPP Service-Based Architecture (SBA), with a clear, modular, and extensible
          implementation
        </li>

        <li>
          Provides documentation and example environments that are more teaching-oriented, making it easier
          for readers to follow step by step
        </li>
      </ul>

      <p>
        The focus of this chapter is to first build a “map” of free5GC for the reader, including its overall
        architecture, source code repositories, and NF program structure concepts, so that you will not get
        lost when diving into deployment details and individual NF implementations later.
      </p>

      <Callout type="Note">
        <p>
          The official free5GC website: <A href="https://free5gc.org">free5gc.org</A>
        </p>
      </Callout>

      <H2 id="32-architecture-overview-of-free5gc">3.2 Architecture Overview of free5GC</H2>

      <p>In practice, free5GC is typically used together with:</p>

      <ul>
        <li>One or more UE instances (either real UEs or simulated UEs)</li>

        <li>A 5G RAN setup (either a real gNB or a simulator)</li>

        <li>A server running the free5GC control plane and user plane services</li>
      </ul>

      <p>
        From a high-level perspective, free5GC mainly implements the <strong>5G Core Network (5GC)</strong>.
        Internally, it is split into multiple Network Functions (NFs) according to 3GPP definitions, and these
        NFs communicate with each other via the SBA architecture. All NFs can be deployed on a single machine,
        or distributed across multiple nodes depending on experimental needs.
      </p>

      <p>In terms of deployment models, common free5GC usage patterns include:</p>

      <ul>
        <li>
          <strong>Single-node deployment</strong>: All NFs and databases run on the same server, making it
          convenient for quick trials and debugging
        </li>

        <li>
          <strong>Multi-node deployment</strong>: Databases, UPF, or certain NFs are separated to simulate a
          more realistic network topology
        </li>

        <li>
          <strong>Containerized environments</strong>: Deployment using Docker / Kubernetes, which facilitates
          integration with other systems or testing in cloud environments
        </li>
      </ul>

      <p>
        The following section of this chapter will first introduce the main free5GC repositories on GitHub,
        and then explain the network component modules in the main repository, laying the groundwork for
        deeper discussions in later chapters. Detailed deployment methods will be covered in Part III of this
        book.
      </p>

      <H3 id="321-main-free5gc-repositories-on-github">3.2.1 Main free5GC Repositories on GitHub</H3>

      <p>
        free5GC is not hosted as a single repository on GitHub. Instead, it consists of a{' '}
        <A href="https://github.com/free5gc/free5gc">main repository</A> combined with multiple{' '}
        <A href="https://github.com/free5gc/free5gc/tree/main/NFs">auxiliary repositories (submodule)</A>,
        forming a complete ecosystem.
      </p>

      <p>
        In the deployment chapters that follow, we will primarily focus on the main repository, covering the
        workflow from source code retrieval and build to NF startup. In this chapter, however, the focus is on
        “understanding the main repository from an architectural and program-structure perspective.”
      </p>

      <H3 id="322-network-component-modules-in-the-free5gc-main-repository">
        3.2.2 Network Component Modules in the free5GC Main Repository
      </H3>

      <p>
        Within the main repository, free5GC follows the 3GPP 5GC definitions and splits different network
        functions into multiple independent Network Functions, as shown in the figure below:
      </p>

      <p>
        <Img src={img0} alt="SBI" />
      </p>

      <p>From a functional perspective, these can be roughly categorized as follows:</p>

      <ul>
        <li>
          <p>
            <strong>{'Access & Mobility Management'}</strong>
          </p>

          <p>
            For example, the AMF is responsible for UE registration, connectivity, and mobility management,
            and serves as the primary entry point for UEs into the 5GC.
          </p>
        </li>

        <li>
          <p>
            <strong>{'Session & User Plane Management'}</strong>
          </p>

          <p>
            For example, SMF and UPF handle the establishment, modification, and release of PDU Sessions, as
            well as actual user data forwarding.
          </p>
        </li>

        <li>
          <p>
            <strong>{'Session & User Plane Management'}</strong>
          </p>

          <p>For example, AUSF and UDM manage UE authentication procedures and subscription data queries.</p>
        </li>

        <li>
          <p>
            <strong>{'Policy & Charging'}</strong>
          </p>

          <p>For example, PCF and CHF provide policy decisions and charging data feedback.</p>
        </li>

        <li>
          <p>
            <strong>Network Slicing Management</strong>
          </p>

          <p>For example, NSSF assists in selecting appropriate network slices and routing paths.</p>
        </li>
      </ul>

      <p>
        In later chapters, we will select key NFs and analyze them in depth from the perspectives of
        “functional role → signaling flow → program implementation.” To help readers more easily step into the
        codebase, the next section will first discuss what a typical NF program structure looks like in
        free5GC.
      </p>

      <H2 id="33-program-structure-of-an-nf">3.3 Program Structure of an NF</H2>

      <p>
        Based on the current free5GC implementation aligned with Release 17, the main structure of an NF
        repository on the SBI side is as follows:
      </p>

      <CodeBlock
        lang="bash"
        code={`.
├── cmd
│   └── main.go
├── go.mod
├── go.sum
├── internal
│   ├── context
│   ├── logger
│   ├── sbi
│   │   ├── api_xxx.go
│   │   ├── consumer
│   │   ├── processor
│   │   ├── router.go
│   │   └── server.go
│   └── util
├── LICENSE
└── pkg`}
      />

      <p>From this directory structure, we can roughly see how an NF is composed at the code level:</p>

      <ul>
        <li>
          <p>
            <code>cmd/main.go</code>: The entry point of the NF. It is mainly responsible for reading
            configurations, creating necessary contexts, initializing logging and various service components,
            and finally starting external interfaces such as the HTTP / SBI server.
          </p>
        </li>

        <li>
          <p>
            <code>go.mod</code> / <code>go.sum</code>: Go module dependency management files that record the
            external packages and versions used by the NF, ensuring a consistent build environment.
          </p>
        </li>

        <li>
          <p>
            <code>internal/context</code>: Typically contains structures related to the NF’s internal
            “execution context” and its core business logic.
          </p>
        </li>

        <li>
          <p>
            <code>internal/logger</code>: Encapsulates logging-related configurations and APIs, such as log
            levels and output formats, so that the entire NF uses a consistent logging interface.
          </p>
        </li>

        <li>
          <p>
            <code>internal/sbi</code>: The main implementation for interacting with other NFs over the 5GC
            SBA:
          </p>

          <ul>
            <li>
              <code>api_xxx.go</code>: API interface definitions and handler skeletons generated from OpenAPI
              / Swagger or written manually, corresponding to service interfaces defined by 3GPP.
            </li>

            <li>
              <code>consumer</code>: Acts as a “client” to call SBI services of other NFs, such as querying
              subscription data from UDM or obtaining policies from PCF.
            </li>

            <li>
              <code>processor</code>: Handles the business logic of SBI messages, converting incoming requests
              into internal workflows, such as updating state machines or triggering internal context module
              functions.
            </li>

            <li>
              <code>router.go</code> / <code>server.go</code>: Code for setting up the HTTP router and
              actually starting the SBI server, wiring URL paths and methods to their corresponding handlers.
            </li>
          </ul>
        </li>

        <li>
          <p>
            <code>internal/util</code>: Contains common utilities used by the NF, such as string processing,
            error wrapping, and shared constants, to avoid scattering them across multiple files.
          </p>
        </li>

        <li>
          <p>
            <code>pkg</code>: Contains factory functions for the NF, such as configuration loading and
            initialization of basic functionalities.
          </p>
        </li>

        <li>
          <p>
            <code>LICENSE</code>: The license file that specifies the open-source license used by the NF /
            project (free5GC uses Apache 2.0), which is crucial for the legality of subsequent modifications
            and reuse.
          </p>
        </li>
      </ul>

      <p>
        Understanding this directory layout and module responsibility split helps you quickly identify the
        following things, when reading any free5GC NF:
      </p>

      <ul>
        <li>
          Where the program starts (<code>cmd/main.go</code>)
        </li>

        <li>
          Where to look for internal processing logic and logging configuration (<code>context</code> /{' '}
          <code>logger</code>)
        </li>

        <li>
          Where to trace SBI message flows and behaviors (server / consumer / processor under <code>sbi</code>
          )
        </li>

        <li>
          Which utilities or shared code can be reused (<code>util</code> / <code>pkg</code>)
        </li>
      </ul>

      <H2 id="34-chapter-summary">3.4 Chapter Summary</H2>

      <p>This chapter establishes a “global map” of free5GC for the reader from three perspectives:</p>

      <ul>
        <li>
          First, we clarified the positioning of free5GC—as an open-source 5G Core platform focused on
          education, research, and PoC—highlighting that its strengths lie in readability and modifiability
          rather than carrier-grade high availability and full feature coverage.
        </li>

        <li>
          Next, centered on the 5GC architecture and the main free5GC GitHub repository, we introduced the
          roles and relationships of various NFs, helping readers place components such as AMF, SMF, UPF, and
          PCF back into the broader 3GPP SBA picture.
        </li>

        <li>
          Finally, using a typical NF directory structure as an example, we explained the division of
          responsibilities across directories such as <code>cmd/main.go</code>, <code>internal</code>, and{' '}
          <code>pkg</code>, providing a practical roadmap for “reading the code” in real projects.
        </li>
      </ul>
    </>
  )
}
