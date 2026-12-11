import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = 'Chapter 8: free5GC Deployment and Configuration'

export default function Page() {
  return (
    <>
      <h1 id="chapter-8-free5gc-deployment-and-configuration">
        Chapter 8: free5GC Deployment and Configuration
      </h1>

      <p>
        The <A href="https://free5gc.org">official free5GC website</A> provides a series of deployment guides.
        In this chapter, we will focus on deployments using bare-metal hosts (including VMs) as well as
        Docker-based containerized environments. Rather than only showing how to deploy free5GC, this chapter
        explains how to configure NF configuration files and compile the source code correctly, helping
        readers understand why these parameters need to be set. This deeper understanding will make it much
        easier to adjust deployment architectures when using free5GC for future research or experiments.
      </p>

      <Callout type="Note">
        <p>The default environment assumed throughout this book is Ubuntu 24.04.</p>
      </Callout>

      <H2 id="81-installing-the-gtp5g-kernel-module">8.1 Installing the GTP5G Kernel Module</H2>

      <H3 id="811-gtp5g-installation">8.1.1 GTP5G Installation</H3>

      <p>
        The gtp5g Linux kernel module is a critical component in any free5GC deployment. Whether you deploy it
        on a bare-metal host (including VMs), run the UPF using Docker containers, or even adopt more advanced
        Kubernetes-based architectures in the future, gtp5g must be installed on the host (including the
        container host running the UPF) that actually <strong>carries UPF user-plane traffic</strong>.
      </p>

      <p>
        The reason is: gtp5g is a Linux kernel module. The UPF itself does not directly process all GTP-U
        packets, instead, it relies on this kernel module to perform packet encapsulation, decapsulation, and
        forwarding.
      </p>

      <ol>
        <li>
          <p>Install required packages</p>

          <CodeBlock
            lang="bash"
            code={`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev`}
          />
        </li>

        <li>
          <p>Install GTP5G</p>

          <CodeBlock
            lang="bash"
            code={`git clone -b v0.9.14 https://github.com/free5gc/gtp5g.git
cd gtp5g
make
sudo make install`}
          />
        </li>
      </ol>

      <H3 id="812-packet-forwarding">8.1.2 Packet Forwarding</H3>

      <p>
        Since the kernel module is responsible for forwarding user-plane packets, IP Forward function must be
        enabled on the host running the UPF.
      </p>

      <ol>
        <li>
          <p>Disable the firewall</p>

          <CodeBlock
            lang="bash"
            code={`sudo systemctl stop ufw
sudo systemctl disable ufw`}
          />
        </li>

        <li>
          <p>Enable forwarding</p>

          <p>
            Note that the <code>dn_interface</code> field in the second command must be replaced with the name
            of the host’s outbound network interface.
          </p>

          <CodeBlock
            lang="bash"
            code={`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <dn_interface> -j MASQUERADE
sudo iptables -A FORWARD -p tcp -m tcp --tcp-flags SYN,RST SYN -j TCPMSS --set-mss 1400`}
          />
        </li>
      </ol>

      <H2 id="82-bare-metal-deployment-including-vm-deployment">
        8.2 Bare-Metal Deployment (Including VM Deployment)
      </H2>

      <H3 id="821-installing-go">8.2.1 Installing Go</H3>

      <Callout type="Note">
        <p>The Go version currently used by the official free5GC project is Go 1.26.2.</p>
      </Callout>

      <ol>
        <li>
          <p>Install Go</p>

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
          <p>Verify installation</p>

          <CodeBlock lang="bash" code={`go version`} />

          <p>If the Go version is displayed, the installation was successful!</p>
        </li>
      </ol>

      <H3 id="822-fetching-and-building-free5gc-source-code">
        8.2.2 Fetching and Building free5GC Source Code
      </H3>

      <ol>
        <li>
          <p>Clone the official repository from GitHub</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc`}
          />

          <Callout type="Note">
            <p>
              -j <code>nproc</code> argument enables parallel downloading for faster cloning!
            </p>

            <p>
              The --recursive option ensures that, in addition to the main free5GC repository, all NFs
              included as Git submodules are also downloaded.
            </p>
          </Callout>
        </li>

        <li>
          <p>Compilation</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc
make`}
          />
        </li>

        <li>
          <p>Modify configuration files</p>

          <p>
            Before starting free5GC, configuration files for three NFs must be modified: AMF, SMF, and UPF.
            These changes allow the core network to accept connections from an external gNB.
          </p>

          <ul>
            <li>
              <p>AMF (~/free5gc/config/amfcfg.yaml)</p>

              <p>
                Replace <code>ngapIpList</code> with the IP address of the host’s external network interface.
                This allows the gNB to connect to the AMF using this IP address.
              </p>

              <CodeBlock
                lang="yaml"
                code={`ngapIpList:
  - <your export IP>`}
              />
            </li>

            <li>
              <p>SMF (~/free5gc/config/smfcfg.yaml)</p>

              <p>
                Replace the N3 interface endpoint IP in <code>interfaces</code> with the UPF’s
                user-plane-facing IP. This allows the SMF to inform the gNB where to establish the user-plane
                connection.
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
              <p>UPF (~/free5gc/config/upfcfg.yaml)</p>

              <p>
                Replace the <code>ifList</code> address in <code>gtpu</code> with the UPF’s external interface
                IP so the gNB can connect to the UPF using this IP address.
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
          <p>Execution</p>

          <p>
            After completing the configuration file modifications, you can use the execution scripts provided
            in the free5GC project to start the entire core network with a single command.
          </p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc
./run.sh`}
          />

          <p>
            Once started, you will see extensive log output. If no ERROR messages appear, the core network has
            been successfully launched.
          </p>
        </li>
      </ol>

      <H2 id="83-docker-docker-based-containerized-deployment">
        8.3 Docker Docker-Based Containerized Deployment
      </H2>

      <p>
        In addition to bare-metal execution, free5GC also provides Docker Compose configurations for quickly
        deploying the core network. Two approaches are supported: using official images or building images
        locally.
      </p>

      <Callout type="Caution">
        <p>
          Before proceeding, install Docker Engine by following the instructions on the{' '}
          <A href="https://docs.docker.com/engine/install/">official Docker website</A>.
        </p>
      </Callout>

      <H3 id="831-using-official-images">8.3.1 Using Official Images</H3>

      <ol>
        <li>
          <p>Clone the free5GC Compose repository</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free5gc/free5gc-compose`} />
        </li>

        <li>
          <p>Start the Compose deployment</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
docker compose -f docker-compose.yaml up`}
          />

          <p>
            After the images are pulled, the core network will start automatically, with each NF running in
            its own container.
          </p>
        </li>

        <li>
          <p>Stop the Compose deployment</p>

          <p>
            You can press Ctrl+C to stop the containers, which will display the container shutdown logs.
            However, you still need to use the <code>down</code> command to fully shut down the Compose.
          </p>

          <CodeBlock lang="bash" code={`docker compose -f docker-compose.yaml down`} />
        </li>
      </ol>

      <H3 id="832-building-images-locally">8.3.2 Building Images Locally</H3>

      <ol>
        <li>
          <p>Clone the free5GC Compose repository</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free5gc/free5gc-compose`} />
        </li>

        <li>
          <p>
            Enter the <code>base</code> directory and fetch the free5GC source code to build the Docker image
          </p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose/base
git clone -j \`nproc\` --recursice https://github.com/free5gc/free5gc`}
          />
        </li>

        <li>
          <p>
            Build the Docker images with command <code>make</code>
          </p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
make all`}
          />
        </li>

        <li>
          <p>Start the Compose deployment using locally built images</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
docker compose -f docker-compose-build.yaml up`}
          />
        </li>

        <li>
          <p>Stop the Compose deployment</p>

          <CodeBlock lang="bash" code={`docker compose -f docker-compose-build.yaml down`} />
        </li>
      </ol>

      <H2 id="84-chapter-summary">8.4 Chapter Summary</H2>

      <p>
        In this chapter, we walked through a complete free5GC deployment from a hands-on perspective. We first
        explained why the gtp5g kernel module must be installed on the host that carries UPF traffic, and
        demonstrated how to enable IP forwarding and basic NAT / MTU settings so that the UPF can correctly
        forward user-plane packets. We then covered installing Go, fetching and compiling the free5GC source
        code on a bare-metal (or VM) environment, and modifying key AMF / SMF / UPF configuration fields
        related to external gNB connectivity, followed by launching the entire core network using{' '}
        <code>run.sh</code>.
      </p>

      <p>
        Building on this foundation, we demonstrated how to deploy free5GC using Docker Compose, either with
        official images or locally built images, allowing readers to choose between “bare-metal deployment”
        and “containerized deployment” based on their needs. With these steps and the underlying rationale
        clearly understood, you should now be able to repeatedly rebuild and adjust free5GC in your own lab
        environment, laying a solid foundation for further exploration of RAN, UE, and more advanced
        networking scenarios.
      </p>
    </>
  )
}
