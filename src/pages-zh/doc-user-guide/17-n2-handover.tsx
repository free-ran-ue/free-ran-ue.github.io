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
          <li>請勿在同一台機器上啟動兩個 gNB，否則會造成 GTP 連接埠衝突。</li>

          <li>請勿在與 free5GC 相同的機器上啟動 UE，否則會導致資料平面轉送失敗。</li>
        </ol>

        <p>部署方式有兩種選擇：</p>

        <ul>
          <li>使用不同的機器。</li>

          <li>
            使用 namespace 隔離。詳細內容請參考
            <A href="/doc-user-guide/18-namespace-n2-handover/">Namespace</A>。
          </li>
        </ul>
      </Callout>

      <Callout type="Note">
        <ul>
          <li>
            N2 handover 由 console 觸發。來源 gNB 向 AMF 發送<strong>Handover Required</strong>，AMF 以
            <strong>Handover Request</strong>準備目標 gNB，UE 將其控制平面與資料平面移轉至目標 gNB，再由目標
            gNB 向 AMF 發送<strong>Handover Notify</strong>。
          </li>

          <li>
            gNB 之間不會直接溝通，因此不需要啟用 Xn。AMF 透過目標 gNB 的 gNB ID 與 TAC 來識別目標
            gNB，這些資訊由 console 從目標 gNB 取得。
          </li>

          <li>只有處於單一連線的 UE 才能進行切換。切換前請先關閉 UE 的 DC。</li>

          <li>
            同一環境同時支援<A href="/doc-user-guide/15-xn-handover/">Xn handover</A>與 N2 handover，console
            中各有對應的按鈕。
          </li>

          <li>
            目標 gNB 可以由同一個 AMF（intra-AMF）或另一個 AMF（inter-AMF）服務，這由核心網路決定：free5GC
            支援 intra-AMF N2 handover。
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
                free-ran-ue 使用<code>go1.26.2 linux/amd64</code>進行編譯、測試與執行
              </p>
            </li>

            <li>
              <p>若系統尚未安裝 Golang，請執行以下指令：</p>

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
                  <p>檢查安裝結果，應該會看到版本資訊：</p>

                  <CodeBlock lang="bash" code={`go version`} />
                </li>
              </ul>
            </li>

            <li>
              <p>若已安裝其他版本的 Golang，請執行以下指令進行替換：</p>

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
                free-ran-ue 的 console 使用<code>node v20.19.2</code> / <code>yarn v1.22.22</code>
                進行編譯、測試與執行。
              </p>
            </li>

            <li>
              <p>若系統尚未安裝 node 與 yarn，請執行以下指令：</p>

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
                  <p>檢查安裝結果，應該會看到版本資訊：</p>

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
          <p>下載</p>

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
            編譯完成後，會在<code>build</code>資料夾中產生一個二進位執行檔以及前端靜態檔案。
          </p>
        </li>
      </ul>

      <H2 id="c-start-gnbs">C. 啟動 gNB</H2>

      <ul>
        <li>
          <p>修改 gNB 的設定檔：</p>

          <p>
            <code>YAML</code>設定檔範本位於：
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
            請確認設定內容與你的核心網路設定一致。核心網路設定請參考：
            <A href="/doc-user-guide/01-free5gc/">啟動 free5GC</A>
          </p>

          <p>請注意以下欄位，它們用來將該 gNB 識別為 N2 handover 的目標：</p>

          <ul>
            <li>
              <code>gnbId</code>：每個 gNB 必須有各自的 gNB ID，例如<code>000314</code>與<code>314314</code>。
            </li>

            <li>
              <code>tai.tac</code>：該 TAC 必須是 AMF 所支援的（<code>amfcfg.yaml</code>中的
              <code>supportTaiList</code>）。
            </li>
          </ul>

          <p>
            進行 intra-AMF handover 時，兩個 gNB 都連線至同一個 AMF（<code>amfN2Ip</code>）。N2 handover
            不會使用<code>xnInterface</code>區段。
          </p>

          <p>
            同時請注意<code>staticNrdc</code>欄位應設為<code>false</code>。
          </p>
        </li>

        <li>
          <p>啟動 gNB：</p>

          <p>
            設定好<code>YAML</code>檔後，執行<code>build</code>資料夾中的執行檔，並以指定的設定檔啟動 gNB：
          </p>

          <ul>
            <li>
              <p>gNB-ho-1：</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-1.yaml`} />
            </li>

            <li>
              <p>gNB-ho-2：</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-ho-2.yaml`} />
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="d-start-ue">D. 啟動 UE</H2>

      <ul>
        <li>
          <p>修改 UE 的設定檔：</p>

          <p>
            <code>YAML</code>設定檔範本位於<code>free-ran-ue/config/ue-ho.yaml</code>。
          </p>

          <p>
            請確認設定內容與你的 web console 設定一致，尤其是<code>authenticationSubscription</code>區段。Web
            console 設定請參考：
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              透過 Webconsole 建立用戶
            </A>
          </p>

          <p>
            請注意<code>ueTunnelDevice</code>欄位，這將是稍後建立的網路介面名稱。UE 不需要設定目標 gNB：來源
            gNB 會在 handover command 中告知 UE 目標 gNB 的位置。
          </p>

          <p>
            UE 必須能夠連到目標 gNB 的<code>ranControlPlaneIp</code> / <code>ranDataPlaneIp</code>
            ，因為它在收到 handover command 後會直接連線至目標 gNB。
          </p>
        </li>

        <li>
          <p>啟動 UE：</p>

          <p>
            設定好<code>YAML</code>檔後，執行<code>build</code>資料夾中的執行檔，並以指定的設定檔啟動 UE：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-ho.yaml`} />
        </li>
      </ul>

      <H2 id="e-start-console">E. 啟動 Console</H2>

      <ul>
        <li>
          <p>修改 console 的設定檔：</p>

          <p>
            <code>YAML</code>設定檔範本位於<code>free-ran-ue/config/console.yaml</code>。
          </p>

          <p>port 欄位將用於存取 console 頁面。</p>

          <p>
            請確認 gNB 的 YAML 設定檔中有供 console 存取的<code>api</code>區段，例如：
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
            設定好<code>YAML</code>檔後，執行<code>build</code>資料夾中的執行檔，並以指定的設定檔啟動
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
                點擊<code>Add gNB</code>按鈕，並依照設定檔輸入兩個 gNB 的 API IP 與連接埠：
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
        UE 啟動後會建立一個網路介面，可使用<code>ifconfig</code>檢查：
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
                清單中。<code>PLMN ID / TAC</code>欄位會顯示該 gNB 的 TAC：
              </p>

              <p>
                <Img src={img3} alt="free-ran-ue-gNB-ho-list" />
              </p>
            </li>

            <li>
              <p>
                點擊該 UE 的<code>N2</code>按鈕，選擇 gNB-ho-2 作為目標 gNB，然後點擊<code>Handover</code>
                。除了來源 gNB 之外，所有已上線的 gNB 都可以選擇，其 TAC 會顯示在位址下方：
              </p>

              <p>
                <Img src={img4} alt="free-ran-ue-gNB-n2-ho" />
              </p>
            </li>

            <li>
              <p>切換完成後，UE 不再列於 gNB-ho-1 中：</p>

              <p>
                <Img src={img5} alt="free-ran-ue-gNB-n2-ho-success" />
              </p>
            </li>

            <li>
              <p>進入 gNB-ho-2 的資訊頁面，UE 會列在 RAN UEs 清單中：</p>

              <p>
                <Img src={img6} alt="free-ran-ue-gNB-n2-ho-target" />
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
      </ul>

      <H2 id="g-trigger-by-api">G. 透過 API 觸發</H2>

      <p>
        Console 是轉送請求至來源 gNB 的 API，該 API 也可以直接呼叫。請使用來源 gNB 的<code>api</code>
        位址，以及目標 gNB 的<code>gnbId</code> / <code>tai.tac</code>：
      </p>

      <CodeBlock
        lang="bash"
        code={`curl -X POST http://10.0.1.2:40104/api/gnb/ue/handover/n2 \\
    -H "Content-Type: application/json" \\
    -d '{"imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001"}'`}
      />

      <p>預期回應：</p>

      <CodeBlock lang="json" code={`{"message":"UE imsi-208930000000001 n2 handover success"}`} />

      <p>
        若 AMF 不接受此切換，回應會是<code>500</code>並附上原因，UE 則會留在來源 gNB。例如使用沒有任何 gNB
        使用的目標 gNB ID：
      </p>

      <CodeBlock
        lang="json"
        code={`{"message":"UE imsi-208930000000001 n2 handover failed: handover preparation failed: timed out waiting for handover command from AMF"}`}
      />

      <p>
        詳細流程請參考設計文件：<A href="/doc-design-document/07-n2-handover/">N2 Handover</A>。
      </p>
    </>
  )
}
