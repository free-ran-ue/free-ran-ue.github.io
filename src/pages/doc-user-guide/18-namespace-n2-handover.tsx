import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-dc-namespace.png'
import img1 from '@/assets/images/free-ran-ue-console-login.png'
import img2 from '@/assets/images/free-ran-ue-gNB-add.png'
import img3 from '@/assets/images/free-ran-ue-gNBs.png'
import img4 from '@/assets/images/free-ran-ue-gNB-ho-list.png'
import img5 from '@/assets/images/free-ran-ue-gNB-n2-ho.png'
import img6 from '@/assets/images/free-ran-ue-gNB-n2-ho-success.png'
import img7 from '@/assets/images/free-ran-ue-gNB-n2-ho-target.png'

export const title = 'N2 Handover with Namespace'

export default function Page() {
  return (
    <>
      <h1 id="n2-handover-with-namespace">N2 Handover with Namespace</h1>

      <Callout type="Note">
        <p>Namespace provides an alternative to using a physical machine.</p>

        <p>
          With namespaces, you can simulate isolated network environments on a single machine, making it
          possible to run both free5GC and free-ran-ue without the need for multiple physical devices.
        </p>

        <p>
          For detailed namespace implementation, please refer to this implementation article:{' '}
          <A href="https://free5gc.org/blog/20250430/20250430/">
            Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher
          </A>
          .
        </p>
      </Callout>

      <Callout type="Note">
        <p>
          The environment is the same as{' '}
          <A href="/doc-user-guide/16-namespace-xn-handover/">Xn Handover with Namespace</A>, so both Xn and
          N2 handover can be triggered in it. N2 handover goes through the AMF: the source gNB sends the{' '}
          <strong>Handover Required</strong>, and the target gNB is identified by its gNB ID and TAC. For more
          details, please refer to <A href="/doc-user-guide/17-n2-handover/">N2 Handover</A>.
        </p>
      </Callout>

      <H2 id="architecture-overview">Architecture Overview</H2>

      <p>
        Since the GTP port and the routing table will get in conflict, we can set up four namespaces for
        free5GC/RAN1/RAN2/UE, which means you don't need to bring up real machines.
      </p>

      <p>
        The topology is the same as the{' '}
        <A href="/doc-user-guide/09-namespace-dynamic-nrdc/">Dynamic NR-DC with Namespace</A>, with RAN1 in
        the place of Master RAN and RAN2 in the place of Secondary RAN:
      </p>

      <p>
        <Img src={img0} alt="free-ran-ue-dc-namespace" />
      </p>

      <H2 id="a-prerequisites">A. Prerequisites</H2>

      <ul>
        <li>
          <p>Golang / Node.js / Yarn</p>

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
source ~/.bashrc

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - 
sudo apt update
sudo apt install -y nodejs
sudo corepack enable`}
          />
        </li>

        <li>
          <p>gtp5g</p>

          <CodeBlock
            lang="bash"
            code={`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev
git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`}
          />
        </li>

        <li>
          <p>MongoDB</p>

          <CodeBlock
            lang="bash"
            code={`sudo apt install -y gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \\
sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl enable mongod --now`}
          />
        </li>
      </ul>

      <H2 id="b-namespace-setup">B. Namespace Setup</H2>

      <ol>
        <li>
          <p>Clone and build free-ran-ue</p>

          <CodeBlock
            lang="bash"
            code={`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make all`}
          />
        </li>

        <li>
          <p>
            Bring up namespaces (under <code>free-ran-ue</code>)
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-up`} />

          <p>
            After using, there is <code>down</code> command to clean up the namespaces:
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-down`} />
        </li>
      </ol>

      <H2 id="c-configure-free5gc">C. Configure free5GC</H2>

      <ol>
        <li>
          <p>Clone free5GC and build</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`}
          />
        </li>

        <li>
          <p>Modify NF configuration:</p>

          <ul>
            <li>
              <p>~/free5gc/config/amfcfg.yaml</p>

              <p>
                Replace <code>ngapIpList</code> IP from <code>127.0.0.18</code> to <code>10.0.1.1</code>:
              </p>

              <CodeBlock
                lang="yaml"
                code={`ngapIpList:
  - 10.0.1.1`}
              />
            </li>

            <li>
              <p>~/free5gc/config/smfcfg.yaml</p>

              <p>
                Replace N3 interface's endpoints IP from <code>127.0.0.8</code> to your <code>10.0.1.1</code>:
              </p>

              <CodeBlock
                lang="yaml"
                code={`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`}
              />
            </li>

            <li>
              <p>~/free5gc/config/upfcfg.yaml</p>

              <p>
                Replace N6 interface address IP from <code>127.0.0.8</code> to <code>10.0.1.1</code>:
              </p>

              <CodeBlock
                lang="yaml"
                code={`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`}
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
            Run free5GC (under <code>free5gc</code>)
          </p>

          <CodeBlock lang="bash" code={`./run.sh`} />
        </li>

        <li>
          <p>
            Run webconsole and create a subscriber by default (under <code>free5gc</code>)
          </p>

          <CodeBlock
            lang="bash"
            code={`cd webconsole
./run.sh`}
          />

          <p>
            For creating a subscriber, please refer to:{' '}
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              Create Subscriber via Webconsole
            </A>
          </p>
        </li>
      </ol>

      <H2 id="d-start-gnbs">D. Start gNBs</H2>

      <p>
        The configuration files <code>config/gnb-ho-1.yaml</code> and <code>config/gnb-ho-2.yaml</code> have
        already been set up with the environment values. No need to modify the configuration.
      </p>

      <p>
        Both gNBs connect to the AMF at <code>10.0.1.1</code>, with their own gNB ID (<code>000314</code> and{' '}
        <code>314314</code>) and TAC <code>000001</code>. The target gNB is selected in the console, and the
        console passes its gNB ID and TAC to the source gNB. N2 handover does not use the{' '}
        <code>xnInterface</code> section.
      </p>

      <ul>
        <li>
          <p>gNB-ho-1</p>

          <ol>
            <li>
              <p>
                Enter the RAN1 namespace (under <code>free-ran-ue</code>)
              </p>

              <CodeBlock lang="bash" code={`make ho-ns-ran1`} />
            </li>

            <li>
              <p>Start gNB-ho-1</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-1.yaml`} />
            </li>
          </ol>
        </li>

        <li>
          <p>gNB-ho-2</p>

          <ol>
            <li>
              <p>
                Enter the RAN2 namespace (under <code>free-ran-ue</code>)
              </p>

              <CodeBlock lang="bash" code={`make ho-ns-ran2`} />
            </li>

            <li>
              <p>Start gNB-ho-2</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-2.yaml`} />
            </li>
          </ol>
        </li>
      </ul>

      <H2 id="e-start-ue">E. Start UE</H2>

      <p>
        The configuration file <code>config/ue-ho.yaml</code> has already been set up with the environment
        values. No need to modify the configuration.
      </p>

      <ol>
        <li>
          <p>
            Enter the UE-namespace (under <code>free-ran-ue</code>)
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-ue`} />
        </li>

        <li>
          <p>Start UE</p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-ho.yaml`} />
        </li>
      </ol>

      <H2 id="f-start-console">F. Start Console</H2>

      <ol>
        <li>
          <p>Run in the host namespace</p>
        </li>

        <li>
          <p>Start Console</p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue console -c config/console.yaml`} />
        </li>

        <li>
          <p>Add gNB</p>

          <ul>
            <li>
              <p>Sign in the console:</p>

              <ul>
                <li>
                  username: <code>admin</code>
                </li>

                <li>
                  password: <code>free-ran-ue</code>
                </li>
              </ul>

              <p>
                <Img src={img1} alt="free-ran-ue-console-login" />
              </p>
            </li>

            <li>
              <p>Add gNB-ho-1 and gNB-ho-2:</p>

              <ul>
                <li>
                  <p>gNB-ho-1</p>

                  <ul>
                    <li>
                      IP Address: <code>10.0.1.2</code>
                    </li>

                    <li>
                      Port: <code>40104</code>
                    </li>
                  </ul>
                </li>

                <li>
                  <p>gNB-ho-2</p>

                  <ul>
                    <li>
                      IP Address: <code>10.0.1.3</code>
                    </li>

                    <li>
                      Port: <code>40104</code>
                    </li>
                  </ul>
                </li>
              </ul>

              <p>
                <Img src={img2} alt="free-ran-ue-gNB-add" />
              </p>
            </li>

            <li>
              <p>Check add success:</p>

              <p>
                <Img src={img3} alt="free-ran-ue-gNBs" />
              </p>
            </li>
          </ul>
        </li>
      </ol>

      <H2 id="g-icmp-test">G. ICMP Test</H2>

      <ol>
        <li>
          <p>
            Enter the UE-namespace (under <code>free-ran-ue</code>)
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-ue`} />
        </li>

        <li>
          <p>
            Check the <code>ueTun0</code> interface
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
        </li>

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
                UE is listed in the RAN UEs list:
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-ho-list" />
              </p>
            </li>

            <li>
              <p>
                Click the <code>N2</code> button of the UE, select gNB-ho-2 as the target gNB and click{' '}
                <code>Handover</code>:
              </p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-n2-ho" />
              </p>
            </li>

            <li>
              <p>After the handover, the UE is no longer listed in gNB-ho-1:</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-n2-ho-success" />
              </p>
            </li>

            <li>
              <p>Enter gNB-ho-2's information page, the UE is listed in the RAN UEs list:</p>

              <p>
                <Img src={img7} alt="free-ran-ue-gNB-n2-ho-target" />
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
      </ol>
    </>
  )
}
