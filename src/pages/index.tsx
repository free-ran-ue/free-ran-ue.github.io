import { A, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue.jpg'

export const title = 'free-ran-ue'

export default function Page() {
  return (
    <>
      <h1 id="free-ran-ue">free-ran-ue</h1>

      <p>
        <Img src={img0} alt="free-ran-ue" />
      </p>

      <H2 id="introduction">
        <strong>Introduction</strong>
      </H2>

      <p>
        <strong>free-ran-ue</strong> is a next-generation open-source 5G RAN/UE project developed by{' '}
        <A href="https://github.com/Alonza0314">Alonza0314</A>.
      </p>

      <p>
        The primary goal of this project is to create a next-generation RAN/UE simulator for testing the{' '}
        <A href="https://free5gc.org/blog/20250219/20250219/">NR-DC (New Radio Dual Connectivity)</A> feature
        in <A href="https://free5gc.org/">free5GC</A>.
      </p>

      <p>
        A key technical innovation of free-ran-ue is the implementation of{' '}
        <A href="/doc-design-document/01-userspace-gtp-u/">userspace GTP-U</A>, replacing the traditional
        kernel-space GTP5G. This approach provides greater flexibility and control over GTP packet
        manipulation, making it easier to manage and customize data plane traffic.
      </p>

      <H2 id="support-features">
        <strong>Support Features</strong>
      </H2>

      <ul>
        <li>
          Fundamental support for <strong>UE registration</strong> and{' '}
          <strong>PDU session establishment</strong> in both control and data planes
        </li>

        <li>
          <strong>Advanced feature</strong>: Support for{' '}
          <A href="https://free5gc.org/blog/20250219/20250219/">NR-DC (New Radio Dual Connectivity)</A>,
          enabling simultaneous data plane connections across two gNBs
        </li>

        <li>
          <strong>Advanced feature</strong>: Support for{' '}
          <A href="/doc-user-guide/15-xn-handover/">Xn Handover</A>, handing over a single connection UE
          between two gNBs from the console with <strong>Path Switch Request</strong>
        </li>

        <li>
          <strong>Multiple UEs</strong>: Launch multiple UEs with a single command.
        </li>

        <li>
          <strong>
            Quick Start <A href="/doc-user-guide/13-frush/">frush</A>
          </strong>
          : Start the core network and gNB/UE at one host for quickly testing the connection.
        </li>
      </ul>

      <p>
        For more information on how to use <strong>free-ran-ue</strong>, please refer to the{' '}
        <A href="/doc-user-guide/">User Guide</A>.
      </p>
    </>
  )
}
