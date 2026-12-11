import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Static NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="static-nr-dc">Static NR-DC</h1>

      <Callout type="Caution">
        <ol>
          <li>請勿在同一台機器上同時啟動 Master-gNB 與 Secondary-gNB，否則會造成 GTP 埠衝突。</li>

          <li>請勿在執行 free5GC 的同一台機器上啟動 UE，否則會導致資料平面轉送失敗。</li>
        </ol>

        <p>部署方式有兩種選擇：</p>

        <ul>
          <li>使用多台獨立的機器。</li>

          <li>
            使用 namespace 隔離。詳情請參考 <A href="/doc-user-guide/06-namespace-static-nrdc/">Namespace</A>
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
              <p>若系統尚未安裝 Golang，請執行下列指令：</p>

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
              <p>若已安裝其他版本的 Golang，請執行下列指令進行替換：</p>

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

      <H2 id="b-clone-and-build-free-ran-ue">B. 下載與編譯 free-ran-ue</H2>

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
make`}
          />

          <p>
            編譯完成後，會在 <code>build</code> 資料夾中產生一個二進位執行檔。
          </p>
        </li>
      </ul>

      <H2 id="c-start-gnbs">C. 啟動 gNB</H2>

      <ul>
        <li>
          <p>修改各 gNB 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於：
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
            請確認設定內容與你的核心網路設定一致。核心網路設定請參考：
            <A href="/doc-user-guide/01-free5gc/">啟動 free5GC</A>
          </p>

          <p>
            另外請留意 <code>xnInterface</code> 區段，它用於 gNB 之間的 Xn 介面：
          </p>

          <ul>
            <li>
              <code>xnListenIp</code> / <code>xnListenPort</code>：此 gNB 的 Xn 位址，供其他 gNB 連線。
            </li>

            <li>
              <code>xnDialIp</code> / <code>xnDialPort</code>：Static NR-DC 必填。Static NR-DC 會在 UE 建立
              PDU Session 時自動建立，因此 master gNB 會向此位址連線至 secondary gNB，此位址應為 secondary gNB
              的 <code>xnListenIp</code> / <code>xnListenPort</code>。
            </li>
          </ul>

          <p>
            也請注意 <code>staticNrdc</code> 欄位，需設為 <code>true</code> 才能啟用 Static NR-DC。
          </p>
        </li>

        <li>
          <p>啟動 gNB：</p>

          <p>
            設定好 <code>YAML</code> 檔案後，執行 <code>build</code> 資料夾中的執行檔，並指定設定檔來啟動各
            gNB：
          </p>

          <ul>
            <li>
              <p>Master-gNB：</p>

              <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb-dc-static-master.yaml`} />
            </li>

            <li>
              <p>Secondary-gNB：</p>

              <CodeBlock
                lang="bash"
                code={`./build/free-ran-ue gnb -c config/gnb-dc-static-secondary.yaml`}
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
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/ue-dc-static.yaml</code>。
          </p>

          <p>
            請確認設定內容與你在 web console 中的設定一致，特別是 <code>authenticationSubscription</code>{' '}
            區段。web console 的設定請參考：
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              透過 Webconsole 建立用戶
            </A>
          </p>

          <p>
            若要測試雙連線（dual connectivity）功能，該使用者底下至少需要設定一條 <strong>flow rule</strong>
            （例如 <code>1.1.1.1/32</code>）。
          </p>

          <p>
            請留意 <code>ueTunnelDevice</code> 欄位，它將是之後建立的網路介面名稱。<code>nrdc</code> 區段只有{' '}
            <code>dcLocalDataPlaneIp</code>，也就是 UE 用於 secondary gNB 資料平面的本地 IP。UE 不需要設定
            secondary gNB 的位置：master gNB 會在 PDU Session 建立後告知 UE。
          </p>
        </li>

        <li>
          <p>啟動 UE：</p>

          <p>
            設定好 <code>YAML</code> 檔案後，執行 <code>build</code> 資料夾中的執行檔，並指定設定檔來啟動 UE：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue-dc-static.yaml`} />
        </li>
      </ul>

      <H2 id="e-icmp-test">E. ICMP 測試</H2>

      <p>
        UE 啟動後會建立一個網路介面，可使用 <code>ifconfig</code> 查看：
      </p>

      <CodeBlock lang="bash" code={`ifconfig`} />

      <p>預期輸出應包含：</p>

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
        透過 Master-gNB 使用 <code>ueTun0</code> 進行 ICMP 測試：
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
        透過 Secondary-gNB 使用 <code>ueTun0</code> 進行 ICMP 測試：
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
    </>
  )
}
