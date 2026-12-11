import { A, Callout, H2 } from '@/components/doc'

export const title = 'User Guide'

export default function Page() {
  return (
    <>
      <h1 id="user-guide">User Guide</h1>

      <Callout type="Note">
        <ul>
          <li>
            It is recommended to set up two separate machines: one dedicated to{' '}
            <A href="https://free5gc.org/">free5GC</A> and the other to free-ran-ue.
          </li>

          <li>
            Alternatively, free-ran-ue offers a single-machine solution with namespaces. For more information,
            please refer to the <A href="#namespace">Namespace</A> section.
          </li>

          <li>
            For another choice, it is convenient to run <A href="#quick-start">frush</A> with{' '}
            <A href="https://free5gc.org/">free5GC</A> on the same host with testing the basic connection.
          </li>
        </ul>
      </Callout>

      <H2 id="basic-usage">Basic Usage</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/01-free5gc/">free5GC</A>
        </li>

        <li>
          <A href="/doc-user-guide/02-free-ran-ue/">free-ran-ue</A>
        </li>

        <li>
          <A href="/doc-user-guide/07-console/">Console</A>
        </li>

        <li>
          <A href="/doc-user-guide/04-logger-level/">Logger Level</A>
        </li>
      </ul>

      <H2 id="quick-start">Quick Start</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/13-frush/">frush</A>
        </li>
      </ul>

      <H2 id="advanced-feature">Advanced Feature</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/05-static-nrdc/">Static NR-DC</A>
        </li>

        <li>
          <A href="/doc-user-guide/08-dynamic-nrdc/">Dynamic NR-DC</A>
        </li>

        <li>
          <A href="/doc-user-guide/15-xn-handover/">Xn Handover</A>
        </li>

        <li>
          <A href="/doc-user-guide/17-n2-handover/">N2 Handover</A>
        </li>

        <li>
          <A href="/doc-user-guide/12-multi-ue/">Multiple UEs</A>
        </li>
      </ul>

      <H2 id="namespace">Namespace</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/03-namespace-free-ran-ue/">free-ran-ue with Namespace</A>
        </li>

        <li>
          <A href="/doc-user-guide/06-namespace-static-nrdc/">Static NR-DC with Namespace</A>
        </li>

        <li>
          <A href="/doc-user-guide/09-namespace-dynamic-nrdc/">Dynamic NR-DC with Namespace</A>
        </li>

        <li>
          <A href="/doc-user-guide/16-namespace-xn-handover/">Xn Handover with Namespace</A>
        </li>

        <li>
          <A href="/doc-user-guide/18-namespace-n2-handover/">N2 Handover with Namespace</A>
        </li>
      </ul>

      <H2 id="docker">Docker</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/10-docker/">Docker Deployment</A>
        </li>

        <li>
          <A href="/doc-user-guide/11-docker-ulcl/">Docker ULCL Deployment</A>
        </li>
      </ul>

      <H2 id="kubernetes">Kubernetes</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/14-helm/">Helm Deployment</A>
        </li>
      </ul>
    </>
  )
}
