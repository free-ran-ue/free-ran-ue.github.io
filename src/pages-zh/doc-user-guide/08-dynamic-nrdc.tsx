import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-console-login.png'
import img1 from '@/assets/images/free-ran-ue-gNB.png'
import img2 from '@/assets/images/free-ran-ue-gNB-add.png'
import img3 from '@/assets/images/free-ran-ue-gNB-info-non-dc.png'
import img4 from '@/assets/images/free-ran-ue-gNB-dc-select.png'
import img5 from '@/assets/images/free-ran-ue-gNB-info-dc.png'
import img6 from '@/assets/images/free-ran-ue-gNB-xnue.png'

export const title = 'Dynamic NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="dynamic-nr-dc">Dynamic NR-DC</h1>

      <Callout type="Caution">
        <ol>
          <li>請勿在同一台機器上啟動 Master-gNB 與 Secondary-gNB，否則會造成 GTP port 衝突。</li>

          <li>請勿在與 free5GC 相同的機器上啟動 UE，否則會造成資料平面轉送失敗。</li>
        </ol>

        <p>部署方式有兩種選擇：</p>

        <ul>
          <li>使用不同的機器。</li>

          <li>
            使用 namespace 隔離，詳情請參考 <A href="/doc-user-guide/09-namespace-dynamic-nrdc/">Namespace</A>
            。
          </li>
        </ul>
      </Callout>

      <H2 id="a-prerequisites">A. 事前準備</H2>

      <ul>
        <li>
          <p>Golang：</p>

          <ul>
            <li>
              <p>
                free-ran-ue 使用 <code>go1.26.2 linux/amd64</code> 進行編譯、測試與執行
              </p>
            </li>

            <li>
              <p>如果系統尚未安裝 Golang，請執行以下指令：</p>

              <ul>
                <li>
                  <p>安裝 Golang：</p>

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
                  <p>確認安裝結果，應該會看到版本資訊：</p>

                  <CodeBlock lang="bash" code={`go version`} />
                </li>
              </ul>
            </li>

            <li>
              <p>如果已安裝其他版本的 Golang，請執行以下指令替換：</p>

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
                free-ran-ue 的 console 使用 <code>node v20.19.2</code> / <code>yarn v1.22.22</code>{' '}
                進行編譯、測試與執行。
              </p>
            </li>

            <li>
              <p>如果系統尚未安裝 node 與 yarn，請執行以下指令：</p>

              <ul>
                <li>
                  <p>安裝 node 與 yarn：</p>

                  <CodeBlock
                    lang="bash"
                    code={`curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - 
sudo apt update
sudo apt install -y nodejs
sudo corepack enable`}
                  />
                </li>

                <li>
                  <p>確認安裝結果，應該會看到版本資訊：</p>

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

      <H2 id="b-clone-and-build-free-ran-ue">B. 下載並編譯 free-ran-ue</H2>

      <ul>
        <li>
          <p>下載（git clone）</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/free-ran-ue.git`} />
        </li>

        <li>
          <p>編譯</p>

          <CodeBlock
            lang="bash"
            code={`cd free-ran-ue
make all`}
          />

          <p>
            編譯完成後，會在 <code>build</code> 資料夾中產生二進位執行檔與前端靜態檔案。
          </p>
        </li>
      </ul>

      <H2 id="c-start-gnbs">C. 啟動 gNB</H2>

      <ul>
        <li>
          <p>修改 gNB 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於：
          </p>

          <ul>
            <li>
              <code>free-ran-ue/config/gnb-dc-dynamic-master.yaml</code>
            </li>

            <li>
              <code>free-ran-ue/config/gnb-dc-dynamic-secondary.yaml</code>
            </li>
          </ul>

          <p>
            請確認設定內容與核心網路的設定一致。核心網路的設定請參考：
            <A href="/doc-user-guide/01-free5gc/">啟動 free5GC</A>
          </p>

          <p>
            也請注意 <code>xnInterface</code> 區段中的 <code>xnListenIp</code> / <code>xnListenPort</code>{' '}
            欄位，這是 gNB 的 Xn 位址，用於 gNB 之間的 Xn 介面。
          </p>

          <p>
            Dynamic NR-DC 不使用 <code>xnDialIp</code> / <code>xnDialPort</code>，這兩個欄位僅用於 static
            NR-DC。Secondary gNB 是在開啟 DC 時於 console 中選擇，console 會將其 Xn 位址傳給 master gNB。
          </p>

          <p>
            另外請注意 <code>staticNrdc</code> 欄位應設為 <code>false</code>，以停用 static NR-DC。
          </p>
        </li>

        <li>
          <p>啟動 gNB：</p>

          <p>
            設定好 <code>YAML</code> 檔後，執行 <code>build</code> 資料夾中的二進位檔，以指定的設定檔啟動
            gNB：
          </p>

          <ul>
            <li>
              <p>Master-gNB：</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-master.yaml`} />
            </li>

            <li>
              <p>Secondary-gNB：</p>

              <CodeBlock
                lang="bash"
                code={`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-secondary.yaml`}
              />
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="d-start-ue">D. 啟動 UE</H2>

      <ul>
        <li>
          <p>修改 UE 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/ue-dc-dynamic.yaml</code>。
          </p>

          <p>
            請確認設定內容與 web console 的設定一致，特別是 <code>authenticationSubscription</code> 區段。web
            console 的設定請參考：
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              透過 Webconsole 建立用戶
            </A>
          </p>

          <p>
            若要測試 dual connectivity 功能，用戶底下至少要設定一條 <strong>flow rule</strong>
            （例如 <code>1.1.1.1/32</code>）。
          </p>

          <p>
            請注意 <code>ueTunnelDevice</code> 欄位，這會是稍後建立的網路介面名稱。<code>nrdc</code> 區段只有{' '}
            <code>dcLocalDataPlaneIp</code>，也就是 UE 用於 secondary gNB 資料平面的本地 IP。UE 不需要設定
            secondary gNB 的位置：開啟 DC 時，master gNB 會告知 UE。
          </p>
        </li>

        <li>
          <p>啟動 UE：</p>

          <p>
            設定好 <code>YAML</code> 檔後，執行 <code>build</code> 資料夾中的二進位檔，以指定的設定檔啟動 UE：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-dc-dynamic.yaml`} />
        </li>
      </ul>

      <H2 id="e-start-console">E. 啟動 Console</H2>

      <ul>
        <li>
          <p>修改 console 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/console.yaml</code>。
          </p>

          <p>port 欄位用於存取 console 頁面。</p>

          <p>
            請確認 gNB 的 YAML 設定檔中有供 console 存取的 <code>api</code> 區段，例如：
          </p>

          <CodeBlock
            lang="yaml"
            code={`api:
  ip: "10.0.1.2"
  port: 40104`}
          />
        </li>

        <li>
          <p>啟動 Console</p>

          <p>
            設定好 <code>YAML</code> 檔後，執行 <code>build</code> 資料夾中的二進位檔，以指定的設定檔啟動
            console：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue console -c config/console.yaml`} />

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
                <Img src={img0} alt="free-ran-ue-console-login" />
              </p>
            </li>

            <li>
              <p>新增 gNB：</p>

              <p>進入 gNB 頁面：</p>

              <p>
                <Img src={img1} alt="free-ran-ue-gNB" />
              </p>

              <p>
                點擊 <code>Add gNB</code> 按鈕，並依照設定檔輸入 gNB 的 API IP 與 port。master gNB 與
                secondary gNB 都要新增，因為開啟 DC 時，secondary gNB 是從已新增的 gNB 中選擇：
              </p>

              <p>
                <Img src={img2} alt="free-ran-ue-gNB-add" />
              </p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="f-icmp-test">F. ICMP 測試</H2>

      <p>
        UE 啟動後會出現一個網路介面，可使用 <code>ifconfig</code> 查看：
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

      <ul>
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
                進入 master gNB 的資訊頁面（在 gNB 頁面中點擊其卡片上的 <code>Open</code>），可以看到 UE 列在
                RAN UEs 清單中，且 DC 為關閉狀態：
              </p>

              <p>
                <Img src={img3} alt="free-ran-ue-gNB-info-non-dc" />
              </p>
            </li>

            <li>
              <p>
                開啟該 UE 的 DC 開關，選擇 secondary gNB 後點擊 <code>Activate DC</code>：
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-dc-select" />
              </p>

              <p>
                任何已上線且啟用 Xn 的 gNB 都可以被選為 secondary gNB。master gNB 會告知 UE secondary gNB
                資料平面的位置。
              </p>
            </li>

            <li>
              <p>確認 UE 的 DC 已開啟：</p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-info-dc" />
              </p>
            </li>

            <li>
              <p>確認 UE 已列在 secondary gNB 的 Xn UEs 清單中：</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-xnue" />
              </p>
            </li>
          </ol>

          <p>
            若要關閉 DC，只要關閉該 UE 的 DC 開關即可。不需要做任何選擇，master gNB 會釋放該 UE 所使用的
            secondary gNB。
          </p>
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
      </ul>
    </>
  )
}
