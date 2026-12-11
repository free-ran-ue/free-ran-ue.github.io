import { Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-console-login.png'
import img1 from '@/assets/images/free-ran-ue-dashboard.png'
import img2 from '@/assets/images/free-ran-ue-gNB.png'
import img3 from '@/assets/images/free-ran-ue-gNB-add.png'
import img4 from '@/assets/images/free-ran-ue-gNB-add-success.png'
import img5 from '@/assets/images/free-ran-ue-ran-ue.png'
import img6 from '@/assets/images/free-ran-ue-xn-ue.png'

export const title = 'Console'

export default function Page() {
  return (
    <>
      <h1 id="console">Console</h1>

      <Callout type="Note">
        <p>
          This is free-ran-ue management tool. The console is used to check the gNB and UE status and manually
          trigger UE's DC and handover (Xn or N2).
        </p>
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

      <H2 id="c-start-console">C. Start Console</H2>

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
        </li>
      </ul>

      <H2 id="d-access-console">D. Access Console</H2>

      <p>
        Start your browser, and access your host's ip with the port configure in the <code>YAML</code> file.
      </p>

      <p>You will see the page like this:</p>

      <p>
        <Img src={img0} alt="free-ran-ue-console-login" />
      </p>

      <p>Enter username and password:</p>

      <ul>
        <li>
          username: <code>admin</code>
        </li>

        <li>
          password: <code>free-ran-ue</code>
        </li>
      </ul>

      <p>
        Then you will see the dashboard. It summarizes the online gNBs, RAN UEs, UEs with DC active and Xn
        UEs, and the radio map shows every added gNB with its UEs (the screenshot is taken after both gNBs are
        added and the UE has DC activated):
      </p>

      <p>
        <Img src={img1} alt="free-ran-ue-dashboard" />
      </p>

      <H2 id="e-add-gnb">E. Add gNB</H2>

      <p>Enter the gNB page. Before any gNB is added, the page is empty:</p>

      <p>
        <Img src={img2} alt="free-ran-ue-gNB" />
      </p>

      <p>
        Click the <code>Add gNB</code> button and enter the target gNB's API IP and port based on the
        configuration file:
      </p>

      <p>
        <Img src={img3} alt="free-ran-ue-gNB-add" />
      </p>

      <p>
        Add success, the gNB is shown as a card with its address, PLMN and UE counts. Click <code>Open</code>{' '}
        on the card to enter the gNB's information page:
      </p>

      <p>
        <Img src={img4} alt="free-ran-ue-gNB-add-success" />
      </p>

      <H2 id="f-ue">F. UE</H2>

      <p>
        At UE page, you can see every UE connected to a gNB, and the UEs served as Xn UE at a secondary gNB.
        Use the filter box to search by IMSI or gNB name.
      </p>

      <ul>
        <li>
          <p>RAN UEs list means there is basic UE connection via gNB, and shows whether DC is enabled:</p>

          <p>
            <Img src={img5} alt="free-ran-ue-ran-ue" />
          </p>
        </li>

        <li>
          <p>
            Xn UEs list means there is DC UE connection at the secondary gNB (the screenshot is taken after DC
            is activated):
          </p>

          <p>
            <Img src={img6} alt="free-ran-ue-xn-ue" />
          </p>
        </li>
      </ul>
    </>
  )
}
