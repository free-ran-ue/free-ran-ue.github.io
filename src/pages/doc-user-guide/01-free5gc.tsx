import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'free5GC'

export default function Page() {
  return (
    <>
      <h1 id="free5gc">free5GC</h1>

      <Callout type="Note">
        <p>
          For more free5GC's information, please refer to{' '}
          <A href="https://free5gc.org/">free5GC's official website</A>
        </p>
      </Callout>

      <H2 id="a-build-and-install-free5gc">A. Build and Install free5GC</H2>

      <p>
        Please refer to the official document:{' '}
        <A href="https://free5gc.org/guide/3-install-free5gc/">Install free5GC</A>
      </p>

      <H2 id="b-start-free5gc">B. Start free5GC</H2>

      <ol>
        <li>
          <p>Setting Parameters</p>

          <ul>
            <li>
              <p>There will be three YAML file need modified:</p>

              <ul>
                <li>~/free5gc/config/amfcfg.yaml</li>

                <li>~/free5gc/config/smfcfg.yaml</li>

                <li>~/free5gc/config/upfcfg.yaml</li>
              </ul>
            </li>

            <li>
              <p>~/free5gc/config/amfcfg.yaml</p>

              <p>
                Replace <code>ngapIpList</code> IP from <code>127.0.0.18</code> to you export IP:
              </p>

              <CodeBlock
                lang="yaml"
                code={`ngapIpList:
  - <your export IP>`}
              />
            </li>

            <li>
              <p>~/free5gc/config/smfcfg.yaml</p>

              <p>
                Replace N3 interface's endpoints IP from <code>127.0.0.8</code> to your export IP:
              </p>

              <CodeBlock
                lang="yaml"
                code={`interfaces:
  - interfaceType: N3
    endpoints:
      - <your export IP>`}
              />
            </li>

            <li>
              <p>~/free5gc/config/upfcfg.yaml</p>

              <p>
                Replace N6 interface address IP from <code>127.0.0.8</code> to your export IP:
              </p>

              <CodeBlock
                lang="yaml"
                code={`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: <your export IP>`}
              />
            </li>
          </ul>
        </li>

        <li>
          <p>Check IP Forward is enabled</p>

          <p>
            If you have rebooted your machine, remember to run these command with setting your export network
            interface:
          </p>

          <CodeBlock
            lang="bash"
            code={`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`}
          />
        </li>

        <li>
          <p>
            Execute <code>run.sh</code> in free5GC
          </p>

          <CodeBlock lang="bash" code={`./run.sh`} />
        </li>
      </ol>

      <H2 id="c-create-a-subscriber-in-free5gc">C. Create A Subscriber in free5GC</H2>

      <p>
        Please refer to the official document:{' '}
        <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
          Create Subscriber via Webconsole
        </A>
      </p>
    </>
  )
}
