import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-console-login.png'
import img1 from '@/assets/images/free-ran-ue-gNB.png'
import img2 from '@/assets/images/free-ran-ue-gNB-add.png'
import img3 from '@/assets/images/free-ran-ue-gNB-ho-list.png'
import img4 from '@/assets/images/free-ran-ue-gNB-n2-ho.png'
import img5 from '@/assets/images/free-ran-ue-gNB-n2-ho-success.png'
import img6 from '@/assets/images/free-ran-ue-gNB-n2-ho-target.png'

export const title = 'N2 Handover'

export default function Page() {
  return (
    <>
      <h1 id="n2-handover">N2 Handover</h1>

      <Callout type="Caution">
        <ol>
          <li>Do not start the two gNBs on the same machine, as this will cause a GTP port conflict.</li>

          <li>
            Do not start the UE on the same machine as free5GC, as this will cause data plane forwarding
            failures.
          </li>
        </ol>

        <p>There are two options for deployment:</p>

        <ul>
          <li>Use separate machines.</li>

          <li>
            Use namespace separation. For details, please refer to{' '}
            <A href="/doc-user-guide/18-namespace-n2-handover/">Namespace</A>.
          </li>
        </ul>
      </Callout>

      <Callout type="Note">
        <ul>
          <li>
            N2 handover is triggered from the console. The source gNB sends the{' '}
            <strong>Handover Required</strong> to the AMF, the AMF prepares the target gNB with the{' '}
            <strong>Handover Request</strong>, the UE moves its control plane and data plane to the target
            gNB, and the target gNB sends the <strong>Handover Notify</strong> to the AMF.
          </li>

          <li>
            The gNBs do not talk to each other, so Xn does not need to be enabled. The target gNB is
            identified to the AMF by its gNB ID and TAC, which the console takes from the target gNB.
          </li>

          <li>Only a UE in single connection can be handed over. Turn off DC of the UE before handover.</li>

          <li>
            The same environment supports both <A href="/doc-user-guide/15-xn-handover/">Xn handover</A> and
            N2 handover. The console has a button for each.
          </li>

          <li>
            The target gNB may be served by the same AMF (intra-AMF) or another AMF (inter-AMF). This is
            decided by the core network: free5GC supports intra-AMF N2 handover.
          </li>
        </ul>
      </Callout>

      <H2 id="a-prerequisites">A. Prerequisites</H2>

      <ul>
        <li>
          <p>Golang:</p>

          <ul>
            <li>
              <p>
                free-ran-ue is built, tested and run with <code>go1.26.2 linux/amd64</code>
              </p>
            </li>

            <li>
              <p>If Golang is not installed on your system, please execute the following commands:</p>

              <ul>
                <li>
                  <p>Install Golang:</p>

                  <CodeBlock
                    lang="bash"
                    code={`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
mkdir -p ~/go/{bin,pkg,src}
# The following assume that your shell is bash:
echo 'export GOPATH=$HOME/go' >> ~/.bashrc
echo 'export GOROOT=/usr/local/go' >> ~/.bashrc
echo 'export PATH=$PATH:$GOPATH/bin:$GOROOT/bin' >> ~/.bashrc
echo 'export GO111MODULE=auto' >> ~/.bashrc
source ~/.bashrc`}
                  />
                </li>

                <li>
                  <p>Check Installation. You should see the version information:</p>

                  <CodeBlock lang="bash" code={`go version`} />
                </li>
              </ul>
            </li>

            <li>
              <p>
                If another version of Golang is installed, please execute the following commands to replace
                it:
              </p>

              <CodeBlock
                lang="bash"
                code={`sudo rm -rf /usr/local/go
wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
source $HOME/.bashrc
go version`}
              />
            </li>
          </ul>
        </li>

        <li>
          <p>Node.js</p>

          <ul>
            <li>
              <p>
                free-ran-ue's console is built, test and run with <code>node v20.19.2</code> /{' '}
                <code>yarn v1.22.22</code>.
              </p>
            </li>

            <li>
              <p>If node and yarn is not installed on your system, olease execute the following commands:</p>

              <ul>
                <li>
                  <p>Install node and yarn:</p>

                  <CodeBlock
                    lang="bash"
                    code={`curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - 
sudo apt update
sudo apt install -y nodejs
sudo corepack enable`}
                  />
                </li>

                <li>
                  <p>Check Installation. You should see the version information:</p>

                  <CodeBlock
                    lang="bash"
                    code={`node -v
yarn -v`}
                  />
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="b-clone-and-build-free-ran-ue">B. Clone and Build free-ran-ue</H2>

      <ul>
        <li>
          <p>Clone</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/free-ran-ue.git`} />
        </li>

        <li>
          <p>Build</p>

          <CodeBlock
            lang="bash"
            code={`cd free-ran-ue
make all`}
          />

          <p>
            After building, a binary executable file and frontend static files will be generated in the{' '}
            <code>build</code> folder.
          </p>
        </li>
      </ul>

      <H2 id="c-start-gnbs">C. Start gNBs</H2>

      <ul>
        <li>
          <p>Modify the configuration file for gNBs:</p>

          <p>
            The configuration <code>YAML</code> file template is located at:
          </p>

          <ul>
            <li>
              <code>free-ran-ue/config/gnb-ho-1.yaml</code>
            </li>

            <li>
              <code>free-ran-ue/config/gnb-ho-2.yaml</code>
            </li>
          </ul>

          <p>
            Ensure that the information matches your core network settings. For core network settings, please
            refer to: <A href="/doc-user-guide/01-free5gc/">Start free5GC</A>
          </p>

          <p>Please pay attention to these fields, which identify the gNB as the target of an N2 handover:</p>

          <ul>
            <li>
              <code>gnbId</code>: each gNB must have its own gNB ID, e.g. <code>000314</code> and{' '}
              <code>314314</code>.
            </li>

            <li>
              <code>tai.tac</code>: the TAC must be supported by the AMF (<code>supportTaiList</code> of{' '}
              <code>amfcfg.yaml</code>).
            </li>
          </ul>

          <p>
            For intra-AMF handover, both gNBs connect to the same AMF (<code>amfN2Ip</code>). The{' '}
            <code>xnInterface</code> section is not used by N2 handover.
          </p>

          <p>
            Also noticed the fields <code>staticNrdc</code> that should be set as <code>false</code>.
          </p>
        </li>

        <li>
          <p>Start gNB:</p>

          <p>
            After configuring the <code>YAML</code> file, execute the binary in the <code>build</code> folder
            to start gNBs with the specified configuration file:
          </p>

          <ul>
            <li>
              <p>gNB-ho-1:</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-1.yaml`} />
            </li>

            <li>
              <p>gNB-ho-2:</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-2.yaml`} />
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="d-start-ue">D. Start UE</H2>

      <ul>
        <li>
          <p>Modify the configuration file for UE:</p>

          <p>
            The configuration <code>YAML</code> file template is located at{' '}
            <code>free-ran-ue/config/ue-ho.yaml</code>.
          </p>

          <p>
            Ensure that the information matches your web console settings, especially the{' '}
            <code>authenticationSubscription</code> section. For web console settings, please refer to:{' '}
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              Create Subscriber via Webconsole
            </A>
          </p>

          <p>
            Pay attention to the <code>ueTunnelDevice</code> field, as this will be the name of the network
            interface created later. The UE does not configure the target gNB: the source gNB tells the UE
            where the target gNB is in the handover command.
          </p>

          <p>
            The UE should be able to reach the target gNB's <code>ranControlPlaneIp</code> /{' '}
            <code>ranDataPlaneIp</code>, as it will connect to the target gNB directly after receiving the
            handover command.
          </p>
        </li>

        <li>
          <p>Start UE:</p>

          <p>
            After configuring the <code>YAML</code> file,execute the binary in the <code>build</code> folder
            to start UE with the specified configuration file:
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-ho.yaml`} />
        </li>
      </ul>

      <H2 id="e-start-console">E. Start Console</H2>

      <ul>
        <li>
          <p>Modify the configuration file for console:</p>

          <p>
            The configuration <code>YAML</code> file template is located at{' '}
            <code>free-ran-ue/config/console.yaml</code>.
          </p>

          <p>The port field will be used for accessing the console page.</p>

          <p>
            Make sure the gNB's configuration YAML has the <code>api</code> section for console access, like:
          </p>

          <CodeBlock
            lang="yaml"
            code={`api:
  ip: "10.0.1.2"
  port: 40104`}
          />
        </li>

        <li>
          <p>Start Console</p>

          <p>
            After configuring the <code>YAML</code> file, execute the binary in the <code>build</code> folder
            to start console with the specified configuration file:
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue console -c config/console.yaml`} />

          <ul>
            <li>
              <p>Sign in console:</p>

              <ul>
                <li>
                  username: <code>admin</code>
                </li>

                <li>
                  password: <code>free-ran-ue</code>
                </li>
              </ul>

              <p>
                <Img src={img0} alt="free-ran-ue-console-login" />
              </p>
            </li>

            <li>
              <p>Add gNB:</p>

              <p>Enter the gNB page:</p>

              <p>
                <Img src={img1} alt="free-ran-ue-gNB" />
              </p>

              <p>
                Click the <code>Add gNB</code> button and enter the API IP and port of both gNBs based on the
                configuration file:
              </p>

              <p>
                <Img src={img2} alt="free-ran-ue-gNB-add" />
              </p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="f-icmp-test">F. ICMP Test</H2>

      <p>
        After UE has started, a network interface will be available. Use <code>ifconfig</code> to check it:
      </p>

      <CodeBlock lang="bash" code={`ifconfig`} />

      <p>Expected output included:</p>

      <CodeBlock
        lang="bash"
        code={`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`}
      />

      <ul>
        <li>
          <p>Before handover:</p>

          <p>
            ICMP test with <code>ueTun0</code> via gNB-ho-1:
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 1.1.1.1 -c 5`} />

          <p>Expected successful output:</p>

          <CodeBlock
            lang="bash"
            code={`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`}
          />
        </li>

        <li>
          <p>Use console to hand over the UE from gNB-ho-1 to gNB-ho-2:</p>

          <ol>
            <li>
              <p>
                Enter gNB-ho-1's information page (click <code>Open</code> on its card in the gNB page), the
                UE is listed in the RAN UEs list. The <code>PLMN ID / TAC</code> shows the TAC of the gNB:
              </p>

              <p>
                <Img src={img3} alt="free-ran-ue-gNB-ho-list" />
              </p>
            </li>

            <li>
              <p>
                Click the <code>N2</code> button of the UE, select gNB-ho-2 as the target gNB and click{' '}
                <code>Handover</code>. Every online gNB except the source gNB can be selected, and its TAC is
                shown under its address:
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-n2-ho" />
              </p>
            </li>

            <li>
              <p>After the handover, the UE is no longer listed in gNB-ho-1:</p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-n2-ho-success" />
              </p>
            </li>

            <li>
              <p>Enter gNB-ho-2's information page, the UE is listed in the RAN UEs list:</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-n2-ho-target" />
              </p>
            </li>
          </ol>
        </li>

        <li>
          <p>After handover:</p>

          <p>
            ICMP test with <code>ueTun0</code> via gNB-ho-2:
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 1.1.1.1 -c 5`} />

          <p>Expected successful output:</p>

          <CodeBlock
            lang="bash"
            code={`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`}
          />
        </li>

        <li>
          <p>Use console to hand over the UE back from gNB-ho-2 to gNB-ho-1:</p>

          <ol>
            <li>Enter gNB-ho-2's information page, the UE is listed in the RAN UEs list.</li>

            <li>
              Click the <code>N2</code> button of the UE, select gNB-ho-1 as the target gNB and click{' '}
              <code>Handover</code>.
            </li>
          </ol>
        </li>

        <li>
          <p>After handover back:</p>

          <p>
            ICMP test with <code>ueTun0</code> via gNB-ho-1:
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 1.1.1.1 -c 5`} />

          <p>Expected successful output:</p>

          <CodeBlock
            lang="bash"
            code={`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`}
          />
        </li>
      </ul>

      <H2 id="g-trigger-by-api">G. Trigger by API</H2>

      <p>
        The console relays to the source gNB's API, which can also be called directly. Use the{' '}
        <code>api</code> address of the source gNB, and the <code>gnbId</code> / <code>tai.tac</code> of the
        target gNB:
      </p>

      <CodeBlock
        lang="bash"
        code={`curl -X POST http://10.0.1.2:40104/api/gnb/ue/handover/n2 \\
    -H "Content-Type: application/json" \\
    -d '{"imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001"}'`}
      />

      <p>Expected response:</p>

      <CodeBlock lang="json" code={`{"message":"UE imsi-208930000000001 n2 handover success"}`} />

      <p>
        If the AMF does not accept the handover, the response is <code>500</code> with the reason, and the UE
        stays at the source gNB. For example, a target gNB ID that no gNB uses:
      </p>

      <CodeBlock
        lang="json"
        code={`{"message":"UE imsi-208930000000001 n2 handover failed: handover preparation failed: timed out waiting for handover command from AMF"}`}
      />

      <p>
        For the procedure, please refer to the design document:{' '}
        <A href="/doc-design-document/07-n2-handover/">N2 Handover</A>.
      </p>
    </>
  )
}
