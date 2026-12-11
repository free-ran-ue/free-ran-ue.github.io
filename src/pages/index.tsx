import { A, FeatureCard, H2, Img } from '@/components/doc'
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
        <FeatureCard to="/doc-user-guide/02-free-ran-ue/" title="UE Registration & PDU Session">
          Full support in both control and data planes.
        </FeatureCard>

        <FeatureCard to="/doc-user-guide/05-static-nrdc/" title="NR-DC">
          Data plane connections across two gNBs at once.
        </FeatureCard>

        <FeatureCard to="/doc-user-guide/15-xn-handover/" title="Xn Handover">
          Move a UE between gNBs over the Xn interface.
        </FeatureCard>

        <FeatureCard to="/doc-user-guide/17-n2-handover/" title="N2 Handover">
          Hand over a UE through the AMF, no Xn needed.
        </FeatureCard>

        <FeatureCard to="/doc-user-guide/12-multi-ue/" title="Multiple UEs">
          Launch many UEs with a single command.
        </FeatureCard>

        <FeatureCard to="/doc-user-guide/13-frush/" title="Quick Start: frush">
          Core network and gNB/UE on one host.
        </FeatureCard>
      </ul>

      <p>
        For more information on how to use <strong>free-ran-ue</strong>, please refer to the{' '}
        <A href="/doc-user-guide/">User Guide</A>.
      </p>
    </>
  )
}
