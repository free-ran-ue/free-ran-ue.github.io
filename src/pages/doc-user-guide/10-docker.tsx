import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Docker Deployment'

export default function Page() {
  return (
    <>
      <h1 id="docker-deployment">Docker Deployment</h1>

      <Callout type="Note">
        <p>
          Docker offers an alternative way to deploy free5GC with free-ran-ue on a single machine without any
          network setting conflicts.
        </p>

        <p>For free5GC NF images, compose will pull the latest version from free5GC's Docker Hub.</p>
      </Callout>

      <H2 id="a-prerequisites">A. Prerequisites</H2>

      <ul>
        <li>
          <p>Docker:</p>

          <ul>
            <li>
              <p>Install</p>

              <CodeBlock
                lang="bash"
                code={`sudo apt update
sudo apt install apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -
sudo add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable"
sudo apt update
sudo apt install docker-ce
sudo systemctl start docker
sudo docker --version`}
              />
            </li>

            <li>
              <p>Docker group (avoid sudo problem)</p>

              <CodeBlock
                lang="bash"
                code={`sudo groupadd docker
sudo usermod -aG docker $USER
newgrp docker`}
              />
            </li>
          </ul>
        </li>

        <li>
          <p>gtp5g</p>

          <ul>
            <li>
              <p>Packages</p>

              <CodeBlock
                lang="bash"
                code={`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev`}
              />
            </li>

            <li>
              <p>Clone, Build and Install</p>

              <CodeBlock
                lang="bash"
                code={`git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`}
              />
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="b-optional-build-free-ran-ue-image">B. (Optional) Build free-ran-ue Image</H2>

      <p>
        If you want to build the image from source code, you need to run this step; otherwise, the compose
        file will pull the image from{' '}
        <A href="https://hub.docker.com/r/alonza0314/free-ran-ue/tags">docker hub</A> with the latest tag. You
        can also modify the tag in the compose file for specified version.
      </p>

      <ul>
        <li>
          <p>Clone</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-compose.git`} />
        </li>

        <li>
          <p>
            Clone the source code and put it under <code>fru-compose</code> directory
          </p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
git clone https://github.com/free-ran-ue/free-ran-ue`}
          />
        </li>

        <li>
          <p>
            Build image under <code>fru-compose</code> directory locally
          </p>

          <CodeBlock lang="bash" code={`make`} />

          <p>
            After building, use <code>docker images</code> cli to check image. The image will be named with{' '}
            <code>alonza0314/free-ran-ue:latest</code>.
          </p>
        </li>
      </ul>

      <H2 id="c-start-compose">C. Start Compose</H2>

      <p>Clone the compose repo:</p>

      <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-compose`} />

      <p>There are four types of docker compose:</p>

      <ul>
        <li>
          <p>Basic free-ran-ue</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose.yaml up`}
          />
        </li>

        <li>
          <p>Static NR-DC</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-dc-static.yaml up`}
          />
        </li>

        <li>
          <p>Dynamic NR-DC</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-dc-dynamic.yaml up`}
          />
        </li>

        <li>
          <p>Xn Handover</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-ho.yaml up`}
          />
        </li>
      </ul>

      <H2 id="d-only-dynamic-nr-dc-xn-handover-console">D. (Only Dynamic NR-DC / Xn Handover) Console</H2>

      <p>
        Start your browser, and access your host's with the port configure in the{' '}
        <code>config/fru-consolecfg.yaml</code>. (defaule is <code>40104</code>)
      </p>

      <p>The gNBs default configuration are:</p>

      <ul>
        <li>
          <p>gNB-master:</p>

          <ul>
            <li>
              IP Address: <code>10.0.4.3</code>
            </li>

            <li>
              Port: <code>40104</code>
            </li>
          </ul>
        </li>

        <li>
          <p>gNB-secondary:</p>

          <ul>
            <li>
              IP Address: <code>10.0.4.5</code>
            </li>

            <li>
              Port: <code>40104</code>
            </li>
          </ul>
        </li>
      </ul>

      <p>For Xn Handover, the gNBs default configuration are:</p>

      <ul>
        <li>
          <p>gNB-ho-1:</p>

          <ul>
            <li>
              IP Address: <code>10.0.4.3</code>
            </li>

            <li>
              Port: <code>40104</code>
            </li>
          </ul>
        </li>

        <li>
          <p>gNB-ho-2:</p>

          <ul>
            <li>
              IP Address: <code>10.0.4.5</code>
            </li>

            <li>
              Port: <code>40104</code>
            </li>
          </ul>
        </li>
      </ul>

      <p>
        For console usage, please refer to: <A href="/doc-user-guide/07-console/">console</A>
      </p>

      <H2 id="e-ue">E. UE</H2>

      <p>
        After docker compose started, UE can be started by entering the <code>ue</code> container.
      </p>

      <ol>
        <li>
          <p>
            Enter <code>ue</code> container
          </p>

          <CodeBlock lang="bash" code={`docker exec -it ue bash`} />
        </li>

        <li>
          <p>Start UE</p>

          <CodeBlock lang="bash" code={`./free-ran-ue ue -c uecfg.yaml`} />
        </li>

        <li>
          <p>Check Network Interface</p>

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
    TX packets 0  bytes 0 (0.0 B)
    TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`}
          />
        </li>

        <li>
          <p>Application</p>

          <p>
            Now, the whole deployment is finished. Network interface <code>ueTun0</code> can be used for any
            application, e.g. ICMP / iperf.
          </p>
        </li>
      </ol>
    </>
  )
}
