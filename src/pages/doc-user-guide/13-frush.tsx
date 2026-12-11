import { Callout, CodeBlock, H2, Table } from '@/components/doc'

export const title = 'frush'

export default function Page() {
  return (
    <>
      <h1 id="frush">frush</h1>

      <Callout type="Note">
        <p>
          frush (free-ran-ue + shell) is a Bash-like interactive shell that provides a convenient interface
          for operating free-ran-ue and validating 5G core network, free5GC, behavior.
        </p>
      </Callout>

      <p>
        Besides using free-ran-ue to fully launch a gNB/UE simulator, if you don't want to go through the
        hassle of creating a UE network interface and simply want to quickly verify whether the data plane
        works after a UE establishes a PDU Session, frush is an excellent choice that allows you to rapidly
        validate the core network functionality locally.
      </p>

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

      <H2 id="b-configure-free5gc">B. Configure free5GC</H2>

      <ol>
        <li>
          <p>Clone free5GC and build</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make all`}
          />
        </li>

        <li>
          <p>Modify NF configuration:</p>

          <Callout type="Note">
            <p>
              Here we deploy a local mode free5GC. So we modify the N3 interface ip to <code>127.0.0.1</code>.
            </p>
          </Callout>

          <ul>
            <li>
              <p>~/free5gc/config/smfcfg.yaml</p>

              <p>
                Replace N3 interface's endpoints IP from <code>127.0.0.8</code> to your <code>127.0.0.1</code>
                :
              </p>

              <CodeBlock
                lang="yaml"
                code={`interfaces:
  - interfaceType: N3
    endpoints:
      - 127.0.0.1`}
              />
            </li>

            <li>
              <p>~/free5gc/config/upfcfg.yaml</p>

              <p>
                Replace N6 interface address IP from <code>127.0.0.8</code> to <code>127.0.0.1</code>:
              </p>

              <CodeBlock
                lang="yaml"
                code={`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 127.0.0.1`}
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
./bin/webconsole`}
          />

          <Callout type="Important">
            <p>You don't need to add subscriber in webconsole, frush can do this.</p>
          </Callout>
        </li>
      </ol>

      <H2 id="c-frush">C. frush</H2>

      <ol>
        <li>
          <p>Clone frush and build</p>

          <CodeBlock
            lang="bash"
            code={`git clone https://github.com/free-ran-ue/frush
cd frush
make`}
          />
        </li>

        <li>
          <p>
            Run (under <code>frush</code>)
          </p>

          <CodeBlock lang="bash" code={`./frush`} />
        </li>

        <li>
          <p>Support commands</p>

          <Table>
            <thead>
              <tr>
                <th>frush CMD</th>
                <th>Args</th>
                <th>Description</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>help</td>
                <td>-</td>
                <td>Show help</td>
              </tr>

              <tr>
                <td>exit</td>
                <td>-</td>
                <td>Exit</td>
              </tr>

              <tr>
                <td>add</td>
                <td>-</td>
                <td>Add a subscriber to free5GC's webconsole</td>
              </tr>

              <tr>
                <td>delete</td>
                <td>-</td>
                <td>Delete a subscriber from free5GC's webconsole</td>
              </tr>

              <tr>
                <td>status</td>
                <td>-</td>
                <td>Show the status of gNB and UE</td>
              </tr>

              <tr>
                <td>gnb</td>
                <td>-</td>
                <td>Start gNB</td>
              </tr>

              <tr>
                <td>reg</td>
                <td>-</td>
                <td>Register UE to free5GC</td>
              </tr>

              <tr>
                <td>dereg</td>
                <td>-</td>
                <td>De-register UE</td>
              </tr>

              <tr>
                <td>ping</td>
                <td>{'{IP}'}</td>
                <td>Ping the DN, if dn is not provided, ping 1.1.1.1 and 8.8.8.8</td>
              </tr>
            </tbody>
          </Table>
        </li>
      </ol>

      <H2 id="d-example">D. Example</H2>

      <p>For general usage, frush can be run as follows:</p>

      <ol>
        <li>
          <code>add</code>: add a subscriber
        </li>

        <li>
          <code>gnb</code>: start gNB
        </li>

        <li>
          <code>reg</code>: register UE
        </li>

        <li>
          <code>ping</code>: check data plane
        </li>

        <li>
          <code>dereg</code>: de-register UE
        </li>

        <li>
          <code>delete</code>: delete subscriber
        </li>

        <li>
          <code>exit</code>: leave frush
        </li>
      </ol>

      <p>
        At any time, the <code>status</code> command can be used to check gNB and UE status.
      </p>
    </>
  )
}
