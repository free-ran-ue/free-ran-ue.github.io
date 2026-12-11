import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Helm Deployment'

export default function Page() {
  return (
    <>
      <h1 id="helm-deployment">Helm Deployment</h1>

      <Callout type="Note">
        <p>
          Helm is a package manager for Kubernetes that simplifies the deployment and management of
          applications. It uses "charts" (pre-configured Kubernetes resource templates) to define, install,
          and upgrade complex Kubernetes applications, making it easier to manage multiple Kubernetes
          manifests as a single unit.
        </p>
      </Callout>

      <H2 id="a-free5gc-helm">A. free5GC Helm</H2>

      <p>Before starting the RAN/UE pods, the free5GC NF pods must be running first.</p>

      <p>
        Please refer to the{' '}
        <A href="https://free5gc.org/guide/7-free5gc-helm/">free5GC official user guide</A> to install the
        free5GC microk8s environment.
      </p>

      <p>
        The guide also covers setting up the Kubernetes environment that will be used in the following steps.
      </p>

      <H2 id="b-free-ran-ue-helm">B. free-ran-ue Helm</H2>

      <ul>
        <li>
          <p>Clone the Helm chart</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-helm`} />
        </li>

        <li>
          <p>Install the chart in the same namespace as free5GC</p>

          <CodeBlock lang="bash" code={`helm install -n free5gc fru ./fru-helm`} />

          <p>
            After use, the <code>uninstall</code> command can be used to delete the pods:
          </p>

          <CodeBlock lang="bash" code={`helm uninstall -n free5gc fru`} />
        </li>

        <li>
          <p>Start gNB</p>

          <p>
            The gNB will automatically start when the pods are initialized and connect to the core network.
          </p>
        </li>

        <li>
          <p>Start UE</p>

          <p>
            Before starting the UE, you need to create a subscriber in the free5GC web console with the
            default slice selection value of <code>01-010203</code>.
          </p>

          <ul>
            <li>
              <p>Get into the pod</p>

              <CodeBlock
                lang="bash"
                code={`kubectl exec -it -n free5gc fru-freeranue-ue-xxxxxxxxxx-xxxxx -- sh`}
              />

              <p>The pod name can be obtained by:</p>

              <CodeBlock lang="bash" code={`kubectl get po -n free5gc`} />
            </li>

            <li>
              <p>Start UE</p>

              <CodeBlock lang="bash" code={`./free-ran-ue ue -c config/ue.yaml`} />
            </li>

            <li>
              <p>Ping test</p>

              <p>Open another terminal and enter the pod</p>

              <CodeBlock lang="bash" code={`ping -I ueTun0 10.100.100.13`} />

              <p>
                <code>10.100.100.13</code> is the default N6 interface IP at PSA-UPF-1.
              </p>

              <p>With a successful ping result, the Helm deployment is complete!</p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="c-customized-gnb-and-ue-profile">C. Customized gNB and UE profile</H2>

      <p>
        Please refer to:{' '}
        <A href="https://github.com/free-ran-ue/fru-helm/blob/main/values.yaml">fru-helm/values.yaml</A>
      </p>

      <Callout type="Caution">
        <p>
          If you customize the fields in <code>values.yaml</code>, please make sure that it matches the
          subscriber data in the web console.
        </p>
      </Callout>
    </>
  )
}
