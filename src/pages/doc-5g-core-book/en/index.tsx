import { A, Callout, H2 } from '@/components/doc'

export const title = '5G Core Easy Learning: free5GC and free-ran-ue'

export default function Page() {
  return (
    <>
      <h1 id="5g-core-easy-learning-free5gc-and-free-ran-ue">
        5G Core Easy Learning: free5GC and free-ran-ue
      </h1>

      <Callout type="Important">
        <p>
          Welcome to the <em>5G Core Book</em>!
        </p>

        <p>
          This book is designed to help you understand the <strong>5G Core (5GC)</strong>,{' '}
          <strong>deploy free5GC</strong>, and build your own <strong>RAN / UE simulator</strong> in the most
          efficient way possible. Even if you’re completely new to 5G, you’ll be able to grow into a 5G core
          network builder who’s ready to work at the cutting edge!
        </p>
      </Callout>

      <H2 id="why-did-we-write-this-book">Why did we write this book?</H2>

      <p>
        When first stepped into the 5G world, everything felt extremely abstract. The standards were packed
        with interfaces, procedures, and acronyms—AMF, SMF, UPF, N1/N2/N3, PDU Session…
      </p>

      <p>
        For many beginners, reading 3GPP specifications or trying to make sense of slide decks often comes
        with the same pain points:
      </p>

      <ul>
        <li>
          <strong>Too many acronyms</strong>: You see a long list of abbreviations, but can’t immediately map
          them to what they actually do.
        </li>

        <li>
          <strong>Concepts feel too abstract</strong>: You may know the names of network functions, but
          struggle to connect them to real packets and real procedures.
        </li>

        <li>
          <strong>3GPP specs are massive</strong>: The documents are extremely detailed and complex, making it
          hard to know where to start.
        </li>
      </ul>

      <p>
        That’s why this book aims to guide you into the world of 5G in the simplest, most intuitive, and most
        hands-on way, helping you build your own 5G core network environment step by step.
      </p>
      <hr />
      <H2 id="who-is-this-book-for">Who is this book for?</H2>

      <ul>
        <li>
          <strong>Students or engineers new to 5G</strong> who need a structured learning path.
        </li>

        <li>
          <strong>Readers who already understand 4G / EPC</strong> and want to learn what 5GC adds and what
          changes.
        </li>

        <li>
          <strong>Anyone interested in free5GC</strong> who wants to understand its architecture and the role
          of each module.
        </li>

        <li>
          <strong>Those who want a reproducible 5G lab environment</strong>, including both the core network
          and a RAN / UE simulator.
        </li>
      </ul>

      <p>
        You don’t need to be fluent in 3GPP specs from day one, but if you have basic networking knowledge (IP
        / TCP / UDP), Linux experience, and familiarity with Docker or Kubernetes, the book will feel much
        smoother to follow.
      </p>
      <hr />
      <H2 id="book-structure-and-how-to-read-it">Book structure and how to read it</H2>

      <p>This series is roughly divided into four parts (feel free to jump around based on your needs):</p>

      <ul>
        <li>
          <p>
            <A href="/doc-5g-core-book/en/part1-history/chapter1/">
              <strong>Part I - Foundation and Evolution of 5G Core Network</strong>
            </A>
          </p>

          <p>
            Traces the evolution from 4G EPC to the 5G Core, and introduces the 3GPP’s overall view of 5GC,
            helping you build a solid big-picture understanding of the system architecture.
          </p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/en/part2-free5gc/chapter3/">
              <strong>Part II - In-Depth Analysis of free5GC Architecture</strong>
            </A>
          </p>

          <p>
            Breaks down core network functions such as AMF, SMF, and UPF one by one, mapping them to real
            modules and procedures.
          </p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/en/part3-deploy/chapter8/">
              <strong>Part III - free5GC Deployment and Common Issues</strong>
            </A>
          </p>

          <p>
            Covers deployment scenarios ranging from single-node setups to multi-node and multi-UPF
            architectures (Docker / Kubernetes), along with common pitfalls and practical troubleshooting
            strategies.
          </p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/en/part4-free-ran-ue/chapter11/">
              <strong>Part IV - free-ran-ue Simulator</strong>
            </A>
          </p>

          <p>
            Explains why a RAN / UE simulator is needed, the design philosophy of free-ran-ue, and how to
            integrate it with free5GC for experiments.
          </p>
        </li>
      </ul>

      <p>
        <strong>If this is your first time learning 5G:</strong>
      </p>

      <ol>
        <li>
          Start by reading <strong>Part I</strong> in full to establish a solid understanding of the overall
          architecture.
        </li>

        <li>
          Continue with <strong>Part II / Part II</strong>I for deeper concepts or hands-on practice.
        </li>

        <li>
          Finally, read <strong>Part IV</strong> and run an End-to-End test using free-ran-ue.
        </li>
      </ol>
      <hr />
      <H2 id="lab-environment-and-open-source-projects">Lab environment and open-source projects</H2>

      <p>This series heavily relies on the following open-source projects:</p>

      <ul>
        <li>
          <p>
            <strong>free5GC</strong>: An open-source 5G Core project
          </p>

          <p>
            For the official site and source code, refer to the{' '}
            <A href="https://www.free5gc.org/">free5GC Official Site</A> and its GitHub repository.
          </p>
        </li>

        <li>
          <p>
            <strong>free-ran-ue</strong>: The RAN / UE simulator provided by this project The source code and
            documentation are available on <A href="https://github.com/free-ran-ue/free-ran-ue">GitHub</A>。
          </p>
        </li>
      </ul>

      <p>For all lab steps in this book, we aim to ensure:</p>

      <ul>
        <li>
          <strong>Reproducibility</strong>: With the same commands and configurations, you should be able to
          run everything in your own environment.
        </li>

        <li>
          <strong>Step-by-step explanations</strong>: We don’t just give commands, we explain why we do it and
          which network function or procedure it corresponds to.
        </li>
      </ul>
    </>
  )
}
