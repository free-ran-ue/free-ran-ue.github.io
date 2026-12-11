import { Callout, CodeBlock, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part3/ulcl.png'

export const title = 'Chapter 9: Multi-Node / Multi-UPF Deployment'

export default function Page() {
  return (
    <>
      <h1 id="chapter-9-multi-node-multi-upf-deployment">Chapter 9: Multi-Node / Multi-UPF Deployment</h1>

      <p>
        In the previous chapter, we completed a basic free5GC deployment in which “all NFs run on a single
        machine.” This single-node architecture is well suited for teaching and small-scale experiments.
        However, in real-world network design, one of the key characteristics of 5G is{' '}
        <strong>
          its support for Control and User Plane Separation (CUPS), as well as the flexibility to deploy
          multiple UPFs—or even hierarchical UPF architectures
        </strong>
        . This chapter starts from the conceptual level, introducing multi-node / multi-UPF architectures and
        the role of the ULCL (Uplink Classifier). We then briefly walk through how such deployments can be
        implemented in free5GC.
      </p>

      <H2 id="91-why-do-we-need-multi-upf-deployments">9.1 Why Do We Need Multi-UPF Deployments?</H2>

      <p>
        In the 5GC design, control-plane NFs (such as AMF, SMF, and PCF) and user-plane NF (UPF) are
        deliberately separated. This allows operators to flexibly determine the number and placement of UPFs
        based on different requirements and scenarios. For example:
      </p>

      <ul>
        <li>
          <strong>Local traffic diversion</strong>: Deploy one or more UPFs in different geographic regions so
          that UE traffic can “exit locally,” reducing backhaul latency.
        </li>

        <li>
          <strong>Edge computing (MEC)</strong>: Place UPFs at edge sites to steer selected traffic directly
          to edge application servers instead of routing everything back to the central data center.
        </li>

        <li>
          <strong>Multi-tenant or service separation</strong>: Assign different UPFs to different enterprise
          private networks or service types (such as video or IoT), and combine them with slicing and policy
          control for finer-grained traffic management.
        </li>
      </ul>

      <p>
        To support these scenarios, 5G introduces “multi-node and multi-layer UPF” concept, where one of the
        key components is the <strong>ULCL (Uplink Classifier)</strong>.
      </p>

      <H2 id="92-what-is-ulcl-uplink-classifier">9.2 What Is ULCL (Uplink Classifier)?</H2>

      <p>
        <Img src={img0} alt="ulcl" />
      </p>

      <p>
        ULCL can be viewed as a “UPF node with traffic diversion capabilities.” Its primary role is to{' '}
        <strong>
          forward traffic to different downstream UPFs or data networks based on specific rules in uplink
          traffic (UE → network)
        </strong>
        . Functionally, it is still a UPF, but in terms of topology placement and rule design, it acts as an
        “aggregation point and traffic splitter.”
      </p>

      <p>From a 3GPP perspective, ULCL has the following characteristics:</p>

      <ul>
        <li>
          <strong>Located upstream, close to the RAN or access network</strong>: It is typically placed
          downstream of the gNB or N3IWF, serving as the first UPF that uplink traffic encounters when
          entering the 5GC.
        </li>

        <li>
          <strong>Performs classification based on 5-tuple, DNN, S-NSSAI, or other fields</strong>: Using PDRs
          (Packet Detection Rules) and related rules, ULCL determines which downstream UPF a packet should be
          forwarded to.
        </li>

        <li>
          <strong>Can connect to multiple downstream UPFs simultaneously</strong>: For example, one path may
          lead to “the normal Internet,” while another leads to an “enterprise private network” or an “edge
          application.”
        </li>
      </ul>

      <p>
        Using an everyday analogy, ULCL is like “a highway merge area”: all vehicles (uplink packets) arrive
        at the merge area first, and are then directed to different exits based on their destination and type.
      </p>

      <p>In practical free5GC deployments, ULCL is commonly used to:</p>

      <ul>
        <li>
          Steer selected application traffic to a local MEC UPF, while the remaining traffic goes through a
          central UPF
        </li>

        <li>Steer traffic to different enterprise private network UPFs based on DNNs / network slices</li>
      </ul>

      <p>
        These architectures will be illustrated with diagrams and configuration examples in the following
        multi-node deployment sections.
      </p>

      <H2 id="93-multi-node-multi-upf-deployment-in-free5gc">
        9.3 Multi-Node / Multi-UPF Deployment in free5GC
      </H2>

      <p>
        In this section, we directly follow the official ULCL deployment as the basis for our introduction.
        The core idea is to configure the SMF with user-plane information that enables the activation of
        multiple UPF instances.
      </p>

      <H3 id="931-changes-to-the-smf-configuration">9.3.1 Changes to the SMF Configuration</H3>

      <p>
        In an ULCL-based SMF configuration, the most critical section is <code>userplaneInformation</code>.
        This section defines which nodes (<code>upNodes</code>) exist in the user-plane topology and how these
        nodes are interconnected (<code>links</code>). A simplified example is shown below, where three{' '}
        <code>upNodes</code> are defined:
      </p>

      <CodeBlock
        lang="yaml"
        code={`userplaneInformation:
  upNodes:
    gNB1:
      ...
    I-UPF:
      ...
    PSA-UPF:
      ...`}
      />

      <p>Here:</p>

      <ul>
        <li>
          <code>gNB1</code> represents an access node (the gNB connected via N3)
        </li>

        <li>
          <code>I-UPF</code> is the upstream diversion node (the ULCL)
        </li>

        <li>
          <code>PSA-UPF</code> is the downstream anchor UPF (PDU Session Anchor)
        </li>
      </ul>

      <p>
        With this declaration, the SMF learns “which user-plane nodes are available” and how to select paths
        when establishing PDU sessions.
      </p>

      <p>
        Next, the <code>links</code> section in <code>userplaneInformation</code> describes connectivity
        between nodes using <code>A</code> / <code>B</code>:
      </p>

      <CodeBlock
        lang="yaml"
        code={`userplaneInformation:
  upNodes:
   ...
  links:
    - A: gNB1
      B: I-UPF
    - A: I-UPF
      B: PSA-UPF`}
      />

      <p>This indicates that:</p>

      <ul>
        <li>
          <code>gNB1</code> connects to <code>I-UPF</code> over the N3 interface
        </li>

        <li>
          <code>I-UPF</code> connects downstream to <code>PSA-UPF</code>
        </li>
      </ul>

      <p>
        After the SMF starts, it builds a “user-plane topology graph” based on the <code>upNodes</code> and{' '}
        <code>links</code> information. This topology is then used as the basis for delivering PFCP rules when
        handling PDU sessions and ULCL traffic steering.
      </p>

      <Callout type="Caution">
        <p>
          The node names used in <code>links</code> <strong>must exactly</strong> match the names declared in{' '}
          <code>upNodes</code> (including case sensitivity). Otherwise, the SMF will fail to resolve the
          nodes, resulting in PDU session establishment failures or incorrect traffic forwarding.
        </p>
      </Callout>

      <H3 id="932-ue-path-configuration">9.3.2 UE Path Configuration</H3>

      <p>
        During ULCL operation, predefined rules can be used to specify which UE traffic should be steered at
        the I-UPF without passing by the PSA-UPF. This is configured using <code>uerouting.yaml</code>, as
        shown below:
      </p>

      <CodeBlock
        lang="yaml"
        code={`info:
  version: 1.0.7
  description: Routing information for UE

ueRoutingInfo:
  UE1:
    members:
      - imsi-208930000000001
    topology:
      - A: gNB1
        B: I-UPF
      - A: I-UPF
        B: PSA-UPF
    specificPath:
      - dest: 1.0.0.1/32
        path: [I-UPF]`}
      />

      <p>This configuration file performs several functions:</p>

      <ul>
        <li>
          Under <code>ueRoutingInfo</code>, the logical name <code>UE1</code> represents a group of UEs. The{' '}
          <code>members</code> field lists the actual UE identities (in this case, there is a single IMSI{' '}
          <code>imsi-208930000000001</code>). If additional UEs need to share the same routing and
          traffic-steering rules, their IMSIs can simply be added to this list.
        </li>

        <li>
          <code>topology</code> defines the “default user-plane topology” for this UE group—that is, the path
          from gNB1 through I-UPF to PSA-UPF. This corresponds to the connectivity declared earlier in the SMF{' '}
          <code>userplaneInformation.links</code> configuration.
        </li>

        <li>
          <code>specificPath</code> is the key ULCL feature: It specifies that when the destination address of
          this UE’s traffic is <code>1.0.0.1/32</code>, the data path traverses only <code>I-UPF</code>. As a
          result, the traffic “exits” at the I-UPF and is not forwarded to the PSA-UPF. In other words, this
          destination-specific traffic is therefore steered at the I-UPF (for example, toward a local MEC or a
          specific service), while all other traffic continues to follow the default topology and is forwarded
          through the PSA-UPF.
        </li>
      </ul>

      <p>
        After the SMF starts and reads <code>uerouting.yaml</code>, it installs the corresponding PDR / FAR
        rules onto the ULCL-UPF based on these settings. These rules allow the I-UPF to distinguish “which
        packets should follow the default path toward the PSA-UPF and which packets can be locally steered and
        handled at the ULCL layer.”
      </p>

      <H2 id="94-chapter-summary">9.4 Chapter Summary</H2>

      <p>
        Starting from the CUPS architecture of the 5GC, this chapter explained why multi-node and multi-UPF
        deployments are commonly required in real-world scenarios. Using ULCL as the entry point, we
        introduced the role of uplink traffic diversion in the 5G core network and its typical application
        scenarios. We then analyzed the official free5GC ULCL example, showing how{' '}
        <code>userplaneInformation.upNodes</code> and <code>links</code> in the SMF configuration describe the
        user-plane topology. We also examined how <code>uerouting.yaml</code> defines, for specific UEs and
        destination addresses, which traffic should be steered directly at the I-UPF and which should continue
        to be forwarded through the PSA-UPF.
      </p>

      <p>
        With these concepts, you should now be able to understand the key configuration elements and
        path-design logic in multi-UPF / ULCL-based architectures, and recognize that “traffic-steering
        decisions are ultimately enforced by the SMF through PFCP UL/DL rules installed on each UPF.” When
        designing more complex topologies in the future (such as multi-layer UPF deployments, MEC scenarios,
        enterprise private networks, or multi-slice environments), keeping the design principles and
        configuration approaches introduced in this chapter in mind will allow you to progressively implement
        and validate various user-plane path designs using free5GC.
      </p>
    </>
  )
}
