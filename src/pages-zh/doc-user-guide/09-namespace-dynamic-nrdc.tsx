import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-dc-namespace.png'
import img1 from '@/assets/images/free-ran-ue-console-login.png'
import img2 from '@/assets/images/free-ran-ue-gNB-add.png'
import img3 from '@/assets/images/free-ran-ue-gNBs.png'
import img4 from '@/assets/images/free-ran-ue-gNB-info-non-dc.png'
import img5 from '@/assets/images/free-ran-ue-gNB-dc-select.png'
import img6 from '@/assets/images/free-ran-ue-gNB-info-dc.png'
import img7 from '@/assets/images/free-ran-ue-gNB-xnue.png'

export const title = 'Dynamic NR-DC（Namespace）'

export default function Page() {
  return (
    <>
      <h1 id="dynamic-nr-dc-with-namespace">Dynamic NR-DC（Namespace）</h1>

      <Callout type="Note">
        <p>Namespace 提供了使用實體機器以外的另一種選擇。</p>

        <p>
          透過 namespace，可以在單一機器上模擬彼此隔離的網路環境，不需要多台實體設備就能同時執行 free5GC 與
          free-ran-ue。
        </p>

        <p>
          namespace 的詳細實作方式，請參考這篇實作文章：
          <A href="https://free5gc.org/blog/20250430/20250430/">
            Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher
          </A>
          。
        </p>
      </Callout>

      <H2 id="architecture-overview">架構總覽</H2>

      <p>
        由於 GTP port 與路由表會發生衝突，我們可以為 free5GC/Master RAN/Secondary RAN/UE 建立四個
        namespace，如此一來就不需要準備實體機器。
      </p>

      <p>以下是這四個 namespace 的部署方式：</p>

      <p>
        <Img src={img0} alt="free-ran-ue-dc-namespace" />
      </p>

      <H2 id="a-prerequisites">A. 事前準備</H2>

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

      <H2 id="b-namespace-setup">B. Namespace 設定</H2>

      <ol>
        <li>
          <p>下載並編譯 free-ran-ue</p>

          <CodeBlock
            lang="bash"
            code={`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make all`}
          />
        </li>

        <li>
          <p>
            建立 namespace（在 <code>free-ran-ue</code> 目錄下）
          </p>

          <CodeBlock lang="bash" code={`make dc-ns-up`} />

          <p>
            使用完畢後，可以用 <code>down</code> 指令清除 namespace：
          </p>

          <CodeBlock lang="bash" code={`make dc-ns-down`} />
        </li>
      </ol>

      <H2 id="c-configure-free5gc">C. 設定 free5GC</H2>

      <ol>
        <li>
          <p>下載並編譯 free5GC</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`}
          />
        </li>

        <li>
          <p>修改 NF 設定：</p>

          <ul>
            <li>
              <p>~/free5gc/config/amfcfg.yaml</p>

              <p>
                將 <code>ngapIpList</code> 的 IP 從 <code>127.0.0.18</code> 改為 <code>10.0.1.1</code>：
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
                將 N3 介面的 endpoints IP 從 <code>127.0.0.8</code> 改為 <code>10.0.1.1</code>：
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
                將 N6 介面的位址 IP 從 <code>127.0.0.8</code> 改為 <code>10.0.1.1</code>：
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
          <p>確認已啟用 IP Forward</p>

          <p>如果機器曾經重新開機，請記得設定對外的網路介面並執行以下指令：</p>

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
            執行 free5GC（在 <code>free5gc</code> 目錄下）
          </p>

          <CodeBlock lang="bash" code={`./run.sh`} />
        </li>

        <li>
          <p>
            執行 webconsole 並建立預設的用戶（在 <code>free5gc</code> 目錄下）
          </p>

          <CodeBlock
            lang="bash"
            code={`cd webconsole
./run.sh`}
          />

          <p>
            建立用戶的方式請參考：
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              透過 Webconsole 建立用戶
            </A>
          </p>

          <p>
            請確認 network slice 底下有一條 flow rule（例如 <code>1.1.1.1/32</code>）。
          </p>
        </li>
      </ol>

      <H2 id="d-start-gnbs">D. 啟動 gNB</H2>

      <p>
        設定檔 <code>config/gnb-dc-dynamic-master.yaml</code> 與{' '}
        <code>config/gnb-dc-dynamic-secondary.yaml</code> 已經依照此環境設定好，不需要再修改。
      </p>

      <p>
        在 dynamic NR-DC 中不需設定 <code>xnDialIp</code> / <code>xnDialPort</code>。secondary gNB 是在開啟 DC
        時於 console 中選擇。
      </p>

      <ul>
        <li>
          <p>Master-gNB</p>

          <ol>
            <li>
              <p>
                進入 Master-RAN namespace（在 <code>free-ran-ue</code> 目錄下）
              </p>

              <CodeBlock lang="bash" code={`make dc-ns-mran`} />
            </li>

            <li>
              <p>啟動 Master-gNB</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-master.yaml`} />
            </li>
          </ol>
        </li>

        <li>
          <p>Secondary-gNB</p>

          <ol>
            <li>
              <p>
                進入 Secondary-RAN namespace（在 <code>free-ran-ue</code> 目錄下）
              </p>

              <CodeBlock lang="bash" code={`make dc-ns-sran`} />
            </li>

            <li>
              <p>啟動 Secondary-gNB</p>

              <CodeBlock
                lang="bash"
                code={`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-secondary.yaml`}
              />
            </li>
          </ol>
        </li>
      </ul>

      <H2 id="e-start-ue">E. 啟動 UE</H2>

      <p>
        設定檔 <code>config/ue-dc-dynamic.yaml</code> 已經依照此環境設定好，不需要再修改。
      </p>

      <ol>
        <li>
          <p>
            進入 UE-namespace（在 <code>free-ran-ue</code> 目錄下）
          </p>

          <CodeBlock lang="bash" code={`make dc-ns-ue`} />
        </li>

        <li>
          <p>啟動 UE</p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-dc-dynamic.yaml`} />
        </li>
      </ol>

      <H2 id="f-start-console">F. 啟動 Console</H2>

      <ol>
        <li>
          <p>在 host namespace 中執行</p>
        </li>

        <li>
          <p>啟動 Console</p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue console -c config/console.yaml`} />
        </li>

        <li>
          <p>新增 gNB</p>

          <ul>
            <li>
              <p>登入 console：</p>

              <ul>
                <li>
                  帳號：<code>admin</code>
                </li>

                <li>
                  密碼：<code>free-ran-ue</code>
                </li>
              </ul>

              <p>
                <Img src={img1} alt="free-ran-ue-console-login" />
              </p>
            </li>

            <li>
              <p>新增 gNB-master 與 gNB-secondary：</p>

              <ul>
                <li>
                  <p>gNB-master</p>

                  <ul>
                    <li>
                      IP Address：<code>10.0.1.2</code>
                    </li>

                    <li>
                      Port：<code>40104</code>
                    </li>
                  </ul>
                </li>

                <li>
                  <p>gNB-secondary</p>

                  <ul>
                    <li>
                      IP Address：<code>10.0.1.3</code>
                    </li>

                    <li>
                      Port：<code>40104</code>
                    </li>
                  </ul>
                </li>
              </ul>

              <p>
                <Img src={img2} alt="free-ran-ue-gNB-add" />
              </p>
            </li>

            <li>
              <p>確認新增成功：</p>

              <p>
                <Img src={img3} alt="free-ran-ue-gNBs" />
              </p>
            </li>
          </ul>
        </li>
      </ol>

      <H2 id="g-icmp-test">G. ICMP 測試</H2>

      <ol>
        <li>
          <p>
            進入 UE-namespace（在 <code>free-ran-ue</code> 目錄下）
          </p>

          <CodeBlock lang="bash" code={`make dc-ns-ue`} />
        </li>

        <li>
          <p>
            確認 <code>ueTun0</code> 介面
          </p>

          <CodeBlock lang="bash" code={`ifconfig`} />

          <p>預期輸出包含：</p>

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
          <p>開啟 DC 之前：</p>

          <p>
            透過 Master-gNB，使用 <code>ueTun0</code> 進行 ICMP 測試：
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 8.8.8.8 -c 5`} />

          <p>預期的成功輸出：</p>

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
            使用 <code>ueTun0</code> 對 <code>1.1.1.1</code> 進行 ICMP 測試（開啟 DC 之前，這也會經由
            Master-gNB）：
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 1.1.1.1 -c 5`} />

          <p>預期的成功輸出：</p>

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
          <p>使用 console 開啟 DC：</p>

          <ol>
            <li>
              <p>
                進入 gNB-master 的資訊頁面（在 gNB 頁面中點擊其卡片上的 <code>Open</code>），可以看到 UE 列在
                RAN UEs 清單中，且 DC 為關閉狀態：
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-info-non-dc" />
              </p>
            </li>

            <li>
              <p>
                開啟該 UE 的 DC 開關，選擇 gNB-secondary 作為 secondary gNB，然後點擊 <code>Activate DC</code>
                ：
              </p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-dc-select" />
              </p>
            </li>

            <li>
              <p>確認 UE 的 DC 已開啟：</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-info-dc" />
              </p>
            </li>

            <li>
              <p>確認 UE 已列在 gNB-secondary 的 Xn UEs 清單中：</p>

              <p>
                <Img src={img7} alt="free-ran-ue-gNB-xnue" />
              </p>
            </li>
          </ol>

          <p>若要關閉 DC，只要關閉該 UE 的 DC 開關即可，不需要做任何選擇。</p>
        </li>

        <li>
          <p>開啟 DC 之後：</p>

          <p>
            透過 Master-gNB，使用 <code>ueTun0</code> 進行 ICMP 測試：
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 8.8.8.8 -c 5`} />

          <p>預期的成功輸出：</p>

          <CodeBlock
            lang="bash"
            code={`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=4.12 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.11 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=3.68 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.63 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.627/3.905/4.120/0.212 ms`}
          />

          <p>
            透過 Secondary-gNB，使用 <code>ueTun0</code> 進行 ICMP 測試：
          </p>

          <CodeBlock lang="bash" code={`ping -I ueTun0 1.1.1.1 -c 5`} />

          <p>預期的成功輸出：</p>

          <CodeBlock
            lang="bash"
            code={`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.80 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.43 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.42 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=4.21 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.78 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 4.210/4.527/4.797/0.225 ms`}
          />
        </li>
      </ol>
    </>
  )
}
