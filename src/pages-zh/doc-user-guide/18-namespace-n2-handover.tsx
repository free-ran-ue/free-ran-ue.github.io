import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-dc-namespace.png'
import img1 from '@/assets/images/free-ran-ue-console-login.png'
import img2 from '@/assets/images/free-ran-ue-gNB-add.png'
import img3 from '@/assets/images/free-ran-ue-gNBs.png'
import img4 from '@/assets/images/free-ran-ue-gNB-ho-list.png'
import img5 from '@/assets/images/free-ran-ue-gNB-n2-ho.png'
import img6 from '@/assets/images/free-ran-ue-gNB-n2-ho-success.png'
import img7 from '@/assets/images/free-ran-ue-gNB-n2-ho-target.png'

export const title = 'N2 Handover（Namespace）'

export default function Page() {
  return (
    <>
      <h1 id="n2-handover-with-namespace">N2 Handover（Namespace）</h1>

      <Callout type="Note">
        <p>Namespace 提供了取代實體機器的另一種選擇。</p>

        <p>
          透過 namespace，可以在單一機器上模擬彼此隔離的網路環境，讓 free5GC 與 free-ran-ue
          能同時執行，而不需要多台實體裝置。
        </p>

        <p>
          namespace 的詳細實作請參考這篇實作文章：
          <A href="https://free5gc.org/blog/20250430/20250430/">
            Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher
          </A>
          。
        </p>
      </Callout>

      <Callout type="Note">
        <p>
          此環境與<A href="/doc-user-guide/16-namespace-xn-handover/">Xn Handover（Namespace）</A>
          相同，因此可以在其中觸發 Xn 與 N2 handover。N2 handover 透過 AMF 進行：來源 gNB 發送
          <strong>Handover Required</strong>，目標 gNB 則以其 gNB ID 與 TAC 識別。更多細節請參考
          <A href="/doc-user-guide/17-n2-handover/">N2 Handover</A>。
        </p>
      </Callout>

      <H2 id="architecture-overview">架構概覽</H2>

      <p>
        由於 GTP 連接埠與路由表會發生衝突，我們可以為 free5GC/RAN1/RAN2/UE 建立四個
        namespace，如此一來就不需要準備實體機器。
      </p>

      <p>
        拓樸與<A href="/doc-user-guide/09-namespace-dynamic-nrdc/">Dynamic NR-DC（Namespace）</A>相同，由 RAN1
        取代 Master RAN 的位置，RAN2 取代 Secondary RAN 的位置：
      </p>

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
            啟動 namespace（於<code>free-ran-ue</code>目錄下）
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-up`} />

          <p>
            使用完畢後，可以使用<code>down</code>指令清除 namespace：
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-down`} />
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
                將<code>ngapIpList</code>的 IP 從<code>127.0.0.18</code>改為<code>10.0.1.1</code>：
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
                將 N3 介面的 endpoints IP 從<code>127.0.0.8</code>改為你的<code>10.0.1.1</code>：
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
                將 N6 介面位址的 IP 從<code>127.0.0.8</code>改為<code>10.0.1.1</code>：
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

          <p>若機器曾經重新開機，記得設定你的對外網路介面並執行以下指令：</p>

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
            執行 free5GC（於<code>free5gc</code>目錄下）
          </p>

          <CodeBlock lang="bash" code={`./run.sh`} />
        </li>

        <li>
          <p>
            執行 webconsole 並建立預設用戶（於<code>free5gc</code>目錄下）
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
        </li>
      </ol>

      <H2 id="d-start-gnbs">D. 啟動 gNB</H2>

      <p>
        設定檔<code>config/gnb-ho-1.yaml</code>與<code>config/gnb-ho-2.yaml</code>
        已依照此環境設定完成，不需要修改設定。
      </p>

      <p>
        兩個 gNB 都連線至位於<code>10.0.1.1</code>的 AMF，各自擁有自己的 gNB ID（<code>000314</code>與
        <code>314314</code>），TAC 皆為<code>000001</code>。目標 gNB 是在 console 中選擇的，console 會將其 gNB
        ID 與 TAC 傳給來源 gNB。N2 handover 不會使用<code>xnInterface</code>區段。
      </p>

      <ul>
        <li>
          <p>gNB-ho-1</p>

          <ol>
            <li>
              <p>
                進入 RAN1 namespace（於<code>free-ran-ue</code>目錄下）
              </p>

              <CodeBlock lang="bash" code={`make ho-ns-ran1`} />
            </li>

            <li>
              <p>啟動 gNB-ho-1</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-1.yaml`} />
            </li>
          </ol>
        </li>

        <li>
          <p>gNB-ho-2</p>

          <ol>
            <li>
              <p>
                進入 RAN2 namespace（於<code>free-ran-ue</code>目錄下）
              </p>

              <CodeBlock lang="bash" code={`make ho-ns-ran2`} />
            </li>

            <li>
              <p>啟動 gNB-ho-2</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-2.yaml`} />
            </li>
          </ol>
        </li>
      </ul>

      <H2 id="e-start-ue">E. 啟動 UE</H2>

      <p>
        設定檔<code>config/ue-ho.yaml</code>已依照此環境設定完成，不需要修改設定。
      </p>

      <ol>
        <li>
          <p>
            進入 UE namespace（於<code>free-ran-ue</code>目錄下）
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-ue`} />
        </li>

        <li>
          <p>啟動 UE</p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-ho.yaml`} />
        </li>
      </ol>

      <H2 id="f-start-console">F. 啟動 Console</H2>

      <ol>
        <li>
          <p>在主機的 namespace 中執行</p>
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
              <p>新增 gNB-ho-1 與 gNB-ho-2：</p>

              <ul>
                <li>
                  <p>gNB-ho-1</p>

                  <ul>
                    <li>
                      IP 位址：<code>10.0.1.2</code>
                    </li>

                    <li>
                      連接埠：<code>40104</code>
                    </li>
                  </ul>
                </li>

                <li>
                  <p>gNB-ho-2</p>

                  <ul>
                    <li>
                      IP 位址：<code>10.0.1.3</code>
                    </li>

                    <li>
                      連接埠：<code>40104</code>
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
            進入 UE namespace（於<code>free-ran-ue</code>目錄下）
          </p>

          <CodeBlock lang="bash" code={`make ho-ns-ue`} />
        </li>

        <li>
          <p>
            檢查<code>ueTun0</code>介面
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
          <p>切換前：</p>

          <p>
            透過 gNB-ho-1 以<code>ueTun0</code>進行 ICMP 測試：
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
          <p>使用 console 將 UE 從 gNB-ho-1 切換至 gNB-ho-2：</p>

          <ol>
            <li>
              <p>
                進入 gNB-ho-1 的資訊頁面（在 gNB 頁面中點擊其卡片上的<code>Open</code>），UE 會列在 RAN UEs
                清單中：
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-ho-list" />
              </p>
            </li>

            <li>
              <p>
                點擊該 UE 的<code>N2</code>按鈕，選擇 gNB-ho-2 作為目標 gNB，然後點擊<code>Handover</code>：
              </p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-n2-ho" />
              </p>
            </li>

            <li>
              <p>切換完成後，UE 不再列於 gNB-ho-1 中：</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-n2-ho-success" />
              </p>
            </li>

            <li>
              <p>進入 gNB-ho-2 的資訊頁面，UE 會列在 RAN UEs 清單中：</p>

              <p>
                <Img src={img7} alt="free-ran-ue-gNB-n2-ho-target" />
              </p>
            </li>
          </ol>
        </li>

        <li>
          <p>切換後：</p>

          <p>
            透過 gNB-ho-2 以<code>ueTun0</code>進行 ICMP 測試：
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
          <p>使用 console 將 UE 從 gNB-ho-2 切換回 gNB-ho-1：</p>

          <ol>
            <li>進入 gNB-ho-2 的資訊頁面，UE 會列在 RAN UEs 清單中。</li>

            <li>
              點擊該 UE 的<code>N2</code>按鈕，選擇 gNB-ho-1 作為目標 gNB，然後點擊<code>Handover</code>。
            </li>
          </ol>
        </li>

        <li>
          <p>切換回來後：</p>

          <p>
            透過 gNB-ho-1 以<code>ueTun0</code>進行 ICMP 測試：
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
      </ol>
    </>
  )
}
