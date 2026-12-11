import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Static NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="static-nr-dc">Static NR-DC</h1>

      <Callout type="Caution">
        <ol>
          <li>
            Do not start the Master-gNB and Secondary-gNB on the same machine, as this will cause a GTP port
            conflict.
          </li>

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
            <A href="/doc-user-guide/06-namespace-static-nrdc/">Namespace</A>.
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
make`}
          />

          <p>
            After building, a binary executable file will be generated in the <code>build</code> folder.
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
              <code>free-ran-ue/config/gnb-dc-static-master.yaml</code>
            </li>

            <li>
              <code>free-ran-ue/config/gnb-dc-static-secondary.yaml</code>
            </li>
          </ul>

          <p>
            Ensure that the information matches your core network settings. For core network settings, please
            refer to: <A href="/doc-user-guide/01-free5gc/">Start free5GC</A>
          </p>

          <p>
            Please also pay attention to the <code>xnInterface</code> section, which is used for the
            Xn-interface between the gNBs:
          </p>

          <ul>
            <li>
              <code>xnListenIp</code> / <code>xnListenPort</code>: the Xn address of this gNB, which other
              gNBs dial.
            </li>

            <li>
              <code>xnDialIp</code> / <code>xnDialPort</code>: required for static NR-DC. Static NR-DC is set
              up automatically when the UE establishes its PDU session, so the master gNB dials the secondary
              gNB at this address, which should be the <code>xnListenIp</code> / <code>xnListenPort</code> of
              the secondary gNB.
            </li>
          </ul>

          <p>
            Also noticed the fields <code>staticNrdc</code> that should be set as <code>true</code> for
            enabling static NR-DC.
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
              <p>Master-gNB:</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-dc-static-master.yaml`} />
            </li>

            <li>
              <p>Secondary-gNB:</p>

              <CodeBlock
                lang="bash"
                code={`./build/free-ran-ue gnb -c config/gnb-dc-static-secondary.yaml`}
              />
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
            <code>free-ran-ue/config/ue-dc-static.yaml</code>.
          </p>

          <p>
            Ensure that the information matches your web console settings, especially the{' '}
            <code>authenticationSubscription</code> section. For web console settings, please refer to:{' '}
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              Create Subscriber via Webconsole
            </A>
          </p>

          <p>
            To test the dual connectivity feature, there should be at least one <strong>flow rule</strong>{' '}
            (e.g. <code>1.1.1.1/32</code>) configured under the subscriber.
          </p>

          <p>
            Pay attention to the <code>ueTunnelDevice</code> field, as this will be the name of the network
            interface created later. The <code>nrdc</code> section only has <code>dcLocalDataPlaneIp</code>,
            the local IP the UE uses for the secondary gNB data plane. The UE does not configure where the
            secondary gNB is: the master gNB tells the UE after the PDU session is established.
          </p>
        </li>

        <li>
          <p>Start UE:</p>

          <p>
            After configuring the <code>YAML</code> file,execute the binary in the <code>build</code> folder
            to start UE with the specified configuration file:
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-dc-static.yaml`} />
        </li>
      </ul>

      <H2 id="e-icmp-test">E. ICMP Test</H2>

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

      <p>
        ICMP test with <code>ueTun0</code> via Master-gNB:
      </p>

      <CodeBlock lang="bash" code={`ping -I ueTun0 8.8.8.8 -c 5`} />

      <p>Expected successful output:</p>

      <CodeBlock
        lang="bash"
        code={`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.71 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.08 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.82 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.25 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.77 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 3.706/3.926/4.252/0.206 ms`}
      />

      <p>
        ICMP test with <code>ueTun0</code> via Secondary-gNB:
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
    </>
  )
}
