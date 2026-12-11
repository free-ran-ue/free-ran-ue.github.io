import { H2, H3, Table } from '@/components/doc'

export const title = 'Chapter 10: Why Do We Need a RAN/UE Simulator?'

export default function Page() {
  return (
    <>
      <h1 id="chapter-10-why-do-we-need-a-ranue-simulator">Chapter 10: Why Do We Need a RAN/UE Simulator?</h1>

      <p>
        {
          'In R&D, testing, and validation workflows related to the 5G Core (5GC), the ability “to generate RAN / UE behavior in a stable, controllable, and reproducible manner” is often far more important than simply “being able to connect to a real base station.” The value of a RAN / UE simulator lies precisely in enabling'
        }{' '}
        <strong>Registration</strong>, <strong>PDU Session establishment</strong>,{' '}
        <strong>user-plane data transmission</strong>, <strong>multi-UE concurrency</strong>, and{' '}
        <strong>abnormal or failure scenarios</strong> to be exercised as fully automated test cases—even when
        real gNBs / UEs are unavailable or intentionally not used.
      </p>

      <p>
        This chapter first explains why many teams eventually find simulators indispensable, then introduces
        commonly used mainstream simulators, along with their respective strengths, limitations, and selection
        considerations.
      </p>

      <H2 id="101-why-not-just-use-real-devices">10.1 Why not just use “real devices”?</H2>

      <ol>
        <li>
          <p>High cost of commercial simulators / test instruments</p>

          <p>
            Commercial simulators (or test instruments) typically provide comprehensive protocol support,
            strong observability, and consistent measurement capabilities, but they also come with several
            drawbacks:
          </p>

          <ul>
            <li>
              <strong>High cost</strong>: Usually involves expensive licenses or full test equipment
              purchases, which can be a significant burden for early-stage PoCs or open-source–oriented
              projects.
            </li>

            <li>
              <strong>Licensing and binding constraints</strong>: Limits on users, feature modules, throughput
              / number of UEs are common, and scaling often incurs additional cost.
            </li>

            <li>
              <strong>Delivery and maintenance</strong>: Hardware delivery, calibration, maintenance, and
              environmental dependencies slow down iteration cycles.
            </li>
          </ul>
        </li>

        <li>
          <p>Real gNB / UE testing is hard to make “controllable and reproducible”</p>

          <p>Even with access to real equipment, teams frequently encounter the following challenges:</p>

          <ul>
            <li>
              <strong>Uncontrollable behavior</strong>: Certain UE behaviors are black-boxed, making abnormal
              scenarios difficult to trigger or precisely reproduce.
            </li>

            <li>
              <strong>Automation challenges</strong>: It is difficult to integrate real RF / hardware into CI
              pipelines, preventing tests from running on every commit.
            </li>

            <li>
              <strong>Limited scalability</strong>: Simulating large numbers of concurrent UEs (e.g., 100 or
              1,000 UEs) quickly becomes costly in both hardware and operational effort.
            </li>
          </ul>
        </li>
      </ol>

      <p>
        As a result, most teams gradually introduce RAN / UE simulators across different phases— “feature
        development → regression testing → stress and concurrency testing → abnormal scenario validation”—to
        make testing faster, more cost-effective, and reproducible.
      </p>

      <H2 id="102-mainstream-simulators-today-integrated-vs-decoupled">
        10.2 Mainstream simulators today: Integrated vs. Decoupled
      </H2>

      <p>Current common open-source approaches can generally be divided into two categories:</p>

      <ul>
        <li>
          <strong>Integrated</strong>: A single tool bundles major RAN and UE behaviors together, providing an
          out-of-the-box experience focused on “getting the flow running quickly.”
        </li>

        <li>
          <strong>Decoupled / Modular</strong>: RAN and UE (or their control-plane and user-plane components)
          are more modular, allowing components to be swapped for different scenarios and enabling more
          fine-grained testing and extensibility.
        </li>
      </ul>

      <H3 id="1021-open-source-simulator-examples">10.2.1 Open-source simulator examples</H3>

      <ol>
        <li>
          <p>Integrated: packetrusher</p>

          <p>
            <code>packetrusher</code> is typically positioned as an integrated solution for “getting things
            running quickly and validating core network procedures.” Its main advantage is low entry cost and
            simple deployment, making it suitable for PoCs and educational use cases.
          </p>

          <ul>
            <li>
              <p>Advantages</p>

              <ul>
                <li>
                  <strong>Quick to get started</strong>: High integration and minimal dependencies make it
                  suitable for rapidly validating basic 5GC procedures.
                </li>

                <li>
                  <strong>Automation-friendly</strong>: Relatively easy to integrate into CI / container-based
                  environments for smoke testing.
                </li>

                <li>
                  <strong>Lower resource requirements</strong>: Generally lightweight for small-scale tests.
                </li>
              </ul>
            </li>

            <li>
              <p>Limitations</p>

              <ul>
                <li>
                  <strong>Limited extensibility and replaceability</strong>: Integrated designs may lack
                  flexibility when deep customization or large-scale concurrency is required.
                </li>

                <li>
                  <strong>Protocol/feature coverage depends on version</strong>: Support for detailed 3GPP
                  features can vary across versions and projects, so required functionality must be verified
                  in advance.
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          <p>Decoupled: free-ran-ue</p>

          <p>
            <code>free-ran-ue</code> is positioned as a more “extensible and integrable” RAN / UE simulator,
            particularly well suited for system-level integration testing and multi-scenario regression.
            Typical use cases include validation with free5GC under different deployment architectures
            (single-node / multi-node / multi-UPF) and traffic patterns.
          </p>

          <ul>
            <li>
              <p>Advantages</p>

              <ul>
                <li>
                  <strong>Extensible architecture</strong>: Well suited for integration into a broader test
                  platform (e.g., dashboards, scenario management, batch jobs).
                </li>

                <li>
                  <strong>System integration testing–friendly</strong>: Ideal for long-running tests,
                  continuous regression, and frequent configuration switching.
                </li>

                <li>
                  <strong>Aligned with “engineering-grade testing”</strong>: Makes it easier to standardize
                  “scenarios, parameters, and outputs,” forming maintainable test assets.
                </li>

                <li>
                  <strong>free5GC integration</strong>: Maintained directly by free5GC committers, ensuring
                  tighter system-level compatibility.
                </li>
              </ul>
            </li>

            <li>
              <p>Limitations</p>

              <ul>
                <li>
                  <strong>No drawbacks</strong>: Practically speaking, the only potential limitation is its
                  relatively recent release and smaller user base.
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ol>

      <H2 id="simple-comparison-table-selection-reference">Simple comparison table (selection reference)</H2>

      <Table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Tool</th>
            <th>Primary use cases</th>
            <th>Advantages</th>
            <th>Limitations</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Integrated</td>
            <td>packetrusher</td>
            <td>Rapid PoC, education, CI smoke tests</td>
            <td>Fast setup, simple deployment, automation-friendly</td>
            <td>Limited customization / scalability; feature coverage must be verified</td>
          </tr>

          <tr>
            <td>Decoupled</td>
            <td>free-ran-ue</td>
            <td>System integration testing, multi-scenario regression, multi-node / multi-UPF validation</td>
            <td>Engineering-oriented, extensible, suitable for long-term test assets</td>
            <td>-</td>
          </tr>
        </tbody>
      </Table>

      <H2 id="summary">Summary</H2>

      <p>
        The core value of RAN / UE simulators is transforming an “uncontrollable real-world environment” into
        “controllable, reproducible, and automatable tests.” Tool selection should align with team maturity:
        integrated solutions are ideal for quick validation, while decoupled architectures are better suited
        for stable regression testing and system integration, where test scenarios can be progressively
        engineered into durable assets.
      </p>
    </>
  )
}
