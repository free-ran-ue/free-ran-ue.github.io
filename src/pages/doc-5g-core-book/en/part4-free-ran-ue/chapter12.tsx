import { A, Callout, H2 } from '@/components/doc'

export const title = 'Chapter 12: How the Simulator Integrates with free5GC'

export default function Page() {
  return (
    <>
      <h1 id="chapter-12-how-the-simulator-integrates-with-free5gc">
        Chapter 12: How the Simulator Integrates with free5GC
      </h1>

      <Callout type="Note">
        <p>
          This chapter assumes that the reader already knows how to start the free5GC core network. Readers
          who are not familiar with the core network can refer to{' '}
          <A href="/doc-5g-core-book/en/part3-deploy/chapter8/">Chapter 8</A>.
        </p>
      </Callout>

      <H2 id="121-ue-data-in-free5gc">12.1 UE Data in free5GC</H2>

      <p>
        Before starting the simulator, we must first add a subscriber record in the free5GC{' '}
        <A href="https://github.com/free5gc/webconsole">Web Console</A>. This is equivalent to declaring a new
        user equipment (UE) to the core network. Detailed steps can be found at:{' '}
        <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
          Create Subscriber via Webconsole
        </A>
        .
      </p>

      <p>
        Conceptually, adding a subscriber is similar to registering “a SIM card or user” with a mobile network
        operator: the operator records the subscriber’s identity, authentication credentials, and allowed
        service profiles. In free5GC, this subscriber record is the basis for determining “whether a UE
        exists, whether it is allowed to register, and which PDU Sessions it is permitted to establish.” If
        the subscriber is not created in advance, subsequent UE registration or authentication procedures will
        typically fail.
      </p>

      <p>
        In practice, you must ensure that the parameters used by the simulator (UE side) are consistent with
        the subscriber data created in the free5GC Web Console, including:
      </p>

      <ul>
        <li>
          <strong>IMSI / SUPI</strong>: The unique subscriber identifier (carried by the UE during
          registration)
        </li>

        <li>
          <strong>Authentication data (K, OP / OPc, etc.)</strong>: Used for the AKA authentication procedure
        </li>

        <li>
          <strong>Slices and services (S-NSSAI, DNN, allowed PDU Session settings)</strong>: Define which
          networks / data services the UE is allowed to access
        </li>
      </ul>

      <p>
        Only after the subscriber has been created do we proceed to the integration steps, where free-ran-ue
        is connected to free5GC with the correct configuration.
      </p>

      <H2 id="122-integration-flow">12.2 Integration Flow</H2>

      <p>
        The next section provides more detailed instructions for each startup mode. However, the “overall”
        integration flow can be summarized as follows:
      </p>

      <ol>
        <li>
          <p>
            <strong>Start the core network</strong> and verify that all NFs are running normally
          </p>
        </li>

        <li>
          <p>
            <strong>Add subscriber data via the Web Console</strong> (UE subscription)
          </p>
        </li>

        <li>
          <p>
            <strong>Start the gNB simulator</strong> and confirm that it is operating correctly, including:
          </p>

          <ul>
            <li>Successful connectivity to the AMF (control plane) / UPF (user plane)</li>

            <li>Control-plane and user-plane ports for UE access are open and listening</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>Start the UE</strong>, connect it to the gNB, and complete the UE registration and PDU
            Session establishment procedures
          </p>
        </li>
      </ol>

      <H2 id="123-startup-methods">12.3 Startup Methods</H2>

      <p>free-ran-ue currently supports the following three startup methods:</p>

      <ol>
        <li>
          <p>Standalone host execution</p>

          <ul>
            <li>
              <p>
                <strong>Advantages</strong>
              </p>

              <ul>
                <li>
                  <strong>Most intuitive and easiest to debug</strong>: Running directly on the host provides
                  clear visibility into network namespaces, interfaces, and routing.
                </li>

                <li>
                  <strong>Best performance</strong>: With one fewer layer of virtualization / isolation,
                  performance is typically closer to bare metal.
                </li>

                <li>
                  <strong>Ideal for quick validation</strong>: Convenient for single-host PoCs, functional
                  checks, and log inspection.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Disadvantages</strong>
              </p>

              <ul>
                <li>
                  <strong>Weaker isolation</strong>: Different test scenarios / experiments may interfere with
                  each other (routing, interfaces, ports, residual state).
                </li>

                <li>
                  <strong>Lower environment consistency</strong>: Differences in system dependencies across
                  users / machines can lead to “it works on my machine” issues.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Best suited for</strong>
              </p>

              <ul>
                <li>
                  Developers who want to get the flow working quickly and frequently modify code / inspect
                  logs.
                </li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              For standalone host startup instructions, refer to the{' '}
              <A href="https://free-ran-ue.github.io/doc-user-guide/02-free-ran-ue/">
                official documentation
              </A>
              .
            </p>
          </Callout>
        </li>

        <li>
          <p>Namespace-based startup</p>

          <ul>
            <li>
              <p>
                <strong>Advantages</strong>
              </p>

              <ul>
                <li>
                  <strong>Good isolation while remaining close to the host network</strong>: Different UEs /
                  gNBs / scenarios can be placed in separate namespaces to reduce interference.
                </li>

                <li>
                  <strong>Well suited for multi-scenario / multi-UE testing</strong>: Enables more natural
                  construction of complex topologies and network isolation on a single machine.
                </li>

                <li>
                  <strong>Still relatively debug-friendly</strong>: Fewer abstraction layers than containers,
                  making network issues easier to trace.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Disadvantages</strong>
              </p>

              <ul>
                <li>
                  <strong>Higher operational complexity</strong>: Requires basic knowledge of Linux
                  namespaces, veth, routing, and privileges.
                </li>

                <li>
                  <strong>Cleanup overhead</strong>: Interrupted tests require careful cleanup of namespaces /
                  interfaces to avoid residual effects on subsequent runs.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Best suited for</strong>
              </p>

              <ul>
                <li>
                  Users who want more realistic network isolation for integration testing on a single host, or
                  who need to run multiple experiments concurrently.
                </li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              For namespace-based startup instructions, refer to the{' '}
              <A href="https://free-ran-ue.github.io/doc-user-guide/03-quickstart-free-ran-ue/">
                official documentation
              </A>
              .
            </p>
          </Callout>
        </li>

        <li>
          <p>Docker container–based virtualization</p>

          <ul>
            <li>
              <p>
                <strong>Advantages</strong>
              </p>

              <ul>
                <li>
                  <strong>Best reproducibility</strong>: Dependencies and versions are encapsulated in
                  containers, making this ideal for team collaboration and CI automation.
                </li>

                <li>
                  <strong>Easy deployment / portability</strong>: The same container configuration can be
                  started quickly on different machines.
                </li>

                <li>
                  <strong>Straightforward integration with test stacks</strong>: Can be composed together with
                  free5GC, user-plane tools, and monitoring components.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Disadvantages</strong>
              </p>

              <ul>
                <li>
                  <strong>More complex network debugging</strong>: NAT, bridges, and port mappings increase
                  troubleshooting complexity.
                </li>

                <li>
                  <strong>Performance and privilege requirements</strong>: Certain network and interface
                  operations may require <code>--privileged</code> or additional capabilities. For free5GC
                  specifically, the UPF relies on the kernel gtp5g module for packet forwarding, which must be
                  handled with care.
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Best suited for</strong>
              </p>

              <ul>
                <li>
                  Users who need reproducible integration tests, CI pipelines, or rapid deployment across
                  multiple environments.
                </li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              For Docker-based startup instructions, refer to the{' '}
              <A href="https://free-ran-ue.github.io/doc-user-guide/10-docker/">official documentation</A>.
            </p>
          </Callout>
        </li>
      </ol>

      <Callout type="Tip">
        <p>Quick selection guide (lazy decision mode)</p>

        <ul>
          <li>
            <strong>Developing / debugging and want logs immediately</strong>: Choose{' '}
            <strong>Standalone host</strong>
          </li>

          <li>
            <strong>Running multiple scenarios on one machine with clearer network isolation</strong>: Choose{' '}
            <strong>Namespace</strong>
          </li>

          <li>
            <strong>Need reproducibility, team sharing, or CI/automation</strong>: Choose{' '}
            <strong>Docker</strong>
          </li>
        </ul>
      </Callout>

      <H2 id="124-configuration-files">12.4 Configuration Files</H2>

      <p>
        The core concept of the configuration is simple:{' '}
        <strong>
          ensure that free5GC (the core network) and the gNB / UE (the simulator) reside on mutually reachable
          networks, with consistent IP / port settings
        </strong>
        .
      </p>

      <p>
        When deploying free5GC in Chapter 8, you configured the service addresses in the AMF / SMF / UPF
        configuration files. Similarly, the gNB configuration file in free-ran-ue must specify the
        corresponding AMF / UPF addresses to successfully establish control-plane and user-plane connectivity.
      </p>

      <ol>
        <li>
          <p>Network and address planning (recommended approach)</p>

          <p>
            Using the free-ran-ue{' '}
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/config/gnb.yaml">
              gNB configuration
            </A>{' '}
            and{' '}
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/config/ue.yaml">UE configuration</A>{' '}
            as examples, the overall topology can be understood in two segments:
          </p>

          <ul>
            <li>
              <p>
                <strong>Core network ↔ gNB (N2 / N3)</strong>: <code>10.0.1.0/24</code>
              </p>

              <ul>
                <li>
                  Core network (AMF / UPF): <code>10.0.1.1</code>
                </li>

                <li>
                  gNB (RAN): <code>10.0.1.2</code>
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>UE ↔ gNB (local access segment)</strong>: <code>10.0.2.0/24</code>
              </p>

              <ul>
                <li>
                  gNB access address exposed to UEs: <code>10.0.2.1</code>
                </li>

                <li>The UE establishes control-plane / user-plane connectivity via this address</li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              Key point: In standalone host mode, “network isolation is not provided automatically.” You must
              ensure that these two subnets are correctly routed / bound on the host (e.g., via appropriate
              interfaces or routing rules). Otherwise, even with correct configuration files, connections will
              fail due to network reachability issues.
            </p>
          </Callout>
        </li>

        <li>
          <p>Key fields in the gNB configuration</p>

          <p>
            The following fields are most commonly required to be aligned (other fields such as{' '}
            <code>plmnId</code> / <code>tai</code> / <code>snssai</code> must also match UE and subscriber
            settings):
          </p>

          <ul>
            <li>
              <p>
                <strong>Core network connectivity (N2 / N3)</strong>
              </p>

              <ul>
                <li>
                  <code>amfN2Ip</code>: AMF N2 IP (e.g., <code>10.0.1.1</code>)
                </li>

                <li>
                  <code>ranN2Ip</code>: gNB N2 IP used to connect to the AMF (e.g., <code>10.0.1.2</code>)
                </li>

                <li>
                  <code>upfN3Ip</code>: UPF N3 IP (e.g., <code>10.0.1.1</code>)
                </li>

                <li>
                  <code>ranN3Ip</code>: gNB N3 IP used to connect to the UPF (e.g., <code>10.0.1.2</code>)
                </li>

                <li>
                  <code>amfN2Port</code>: AMF N2 port (commonly <code>38412</code>)
                </li>

                <li>
                  <code>upfN3Port</code>: UPF N3 GTP-U port (commonly <code>2152</code>)
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>UE access (RAN-facing interfaces)</strong>
              </p>

              <ul>
                <li>
                  <code>ranControlPlaneIp</code> / <code>ranControlPlanePort</code>: Control-plane
                  address/port for UE access (e.g., <code>10.0.2.1:31413</code>)
                </li>

                <li>
                  <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>: Data-plane address/port for UE
                  access (e.g., <code>10.0.2.1:31414</code>)
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Console API (optional)</strong>
              </p>

              <ul>
                <li>
                  <code>api.ip</code> / <code>api.port</code>: API address/port for the Web Console to pull
                  status (e.g., <code>10.0.1.2:40104</code>)
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          <p>
            Key fields in the UE configuration (<code>ue</code> section)
          </p>

          <p>The UE configuration focuses on “which gNB to connect to” and “who the UE is”:</p>

          <ul>
            <li>
              <p>
                <strong>gNB access address</strong>
              </p>

              <ul>
                <li>
                  <code>ranControlPlaneIp</code> / <code>ranControlPlanePort</code>: Must match the gNB’s{' '}
                  <code>ranControlPlaneIp/Port</code> (e.g., <code>10.0.2.1:31413</code>)
                </li>

                <li>
                  <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>: Must match the gNB’s{' '}
                  <code>ranDataPlaneIp/Port</code> (e.g., <code>10.0.2.1:31414</code>)
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Identity and authentication (must match free5GC subscriber data)</strong>
              </p>

              <ul>
                <li>
                  <code>plmnId (mcc/mnc)</code> + <code>msin</code>: Together form the UE identity (one of the
                  sources of IMSI / SUPI)
                </li>

                <li>
                  <code>authenticationSubscription</code>: Authentication parameters (e.g.,{' '}
                  <code>encPermanentKey</code>, <code>encOpcKey</code>, <code>sequenceNumber</code>)
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>User-plane services</strong>
              </p>

              <ul>
                <li>
                  <code>pduSession.dnn</code>: Target DNN for connection (e.g., <code>internet</code>)
                </li>

                <li>
                  <code>pduSession.snssai</code>: Target slice (must match subscriber configuration)
                </li>

                <li>
                  <code>ueTunnelDevice</code>: Prefix for the UE local TUN interface name (e.g.,{' '}
                  <code>ueTun</code>, commonly resulting in <code>ueTun0</code>)
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          <p>Startup order and verification</p>

          <p>
            It is recommended to start the components in the following order and validate them step by step
            (only proceed after each step passes):
          </p>

          <ol>
            <li>
              <p>
                <strong>Start free5GC</strong>, ensuring that AMF, UPF, and other NFs are running normally,
                and that the AMF (N2) and UPF (N3) addresses are reachable from the gNB
              </p>
            </li>

            <li>
              <p>
                <strong>Create the subscriber in the Web Console</strong>, ensuring IMSI / authentication data
                / S-NSSAI / DNN match the UE configuration
              </p>
            </li>

            <li>
              <p>
                <strong>Start the gNB</strong>
              </p>

              <ul>
                <li>Logs should show successful NGAP establishment with the AMF</li>

                <li>
                  If the user plane is enabled, logs should indicate successful user-plane connectivity /
                  tunnel setup with the UPF
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Start the UE</strong>
              </p>

              <ul>
                <li>Logs should show successful UE registration and PDU Session establishment</li>

                <li>
                  The UE TUN interface (e.g., <code>ueTun0</code>) should appear on the host
                </li>
              </ul>
            </li>
          </ol>

          <Callout type="Caution">
            <p>
              If the process stalls: first check “IP reachability” and “IP / port alignment” in the
              configuration files. Only then verify authentication data and slice / DNN consistency.
            </p>
          </Callout>
        </li>
      </ol>

      <H2 id="125-chapter-summary">12.5 Chapter Summary</H2>

      <p>
        This chapter emphasizes that, when integrating free-ran-ue with free5GC, the most critical factor is
        not “which commands to run,” but rather having a clear understanding of the dependency chain: the core
        network must contain the appropriate subscriber data before the gNB can establish control-plane
        connectivity and prepare the user-plane path. Only then can the UE successfully complete registration
        and PDU Session establishment, ultimately creating a local data channel such as <code>ueTun0</code>.
      </p>

      <p>In practice, most issues can be diagnosed quickly by following two principles:</p>

      <ul>
        <li>
          <strong>Connectivity first, authentication second, user plane last</strong>: First verify IP / port
          reachability and interface connectivity, then validate IMSI / authentication data, and slice / DNN
          consistency, and finally inspect PDU Session establishment and that user-plane packets can flow end
          to end.
        </li>

        <li>
          <strong>Configuration consistency</strong>: PLMN, S-NSSAI, and DNN values in the gNB / UE
          configuration files must match the subscriber settings in the free5GC Web Console; otherwise,
          procedures will fail during registration or session establishment.
        </li>
      </ul>

      <p>
        This chapter also compared three startup methods (standalone host, namespace-based, and Docker-based).
        You can select the appropriate deployment approach based on “debugging convenience, isolation
        requirements, reproducibility, and CI integration needs,” and progressively engineer the integration
        workflow into a reusable test environment.
      </p>
    </>
  )
}
