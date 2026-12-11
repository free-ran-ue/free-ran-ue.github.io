import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'free-ran-ue'

export default function Page() {
  return (
    <>
      <h1 id="free-ran-ue">free-ran-ue</h1>

      <Callout type="Caution">
        <p>請勿在執行 free5GC 的同一台機器上啟動 UE，否則會導致資料平面轉送失敗。</p>

        <p>部署方式有兩種選擇：</p>

        <ul>
          <li>使用兩台獨立的機器。</li>

          <li>
            使用 namespace 隔離。詳情請參考 <A href="/doc-user-guide/03-namespace-free-ran-ue/">Namespace</A>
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

      <H2 id="c-start-gnb">C. 啟動 gNB</H2>

      <ul>
        <li>
          <p>修改 gNB 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/gnb.yaml</code>。
          </p>

          <p>
            請確認設定內容與你的核心網路設定一致。核心網路設定請參考：
            <A href="/doc-user-guide/01-free5gc/">啟動 free5GC</A>
          </p>
        </li>

        <li>
          <p>啟動 gNB：</p>

          <p>
            設定好 <code>YAML</code> 檔案後，執行 <code>build</code> 資料夾中的執行檔，並指定設定檔來啟動
            gNB：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb.yaml`} />
        </li>
      </ul>

      <H2 id="d-start-ue">D. 啟動 UE</H2>

      <ul>
        <li>
          <p>修改 UE 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/ue.yaml</code>。
          </p>

          <p>
            請確認設定內容與你在 web console 中的設定一致，特別是 <code>authenticationSubscription</code>{' '}
            區段。web console 的設定請參考：
            <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
              透過 Webconsole 建立用戶
            </A>
          </p>

          <p>
            請留意 <code>ueTunnelDevice</code> 欄位，它將是之後建立的網路介面名稱。
          </p>
        </li>

        <li>
          <p>啟動 UE：</p>

          <p>
            設定好 <code>YAML</code> 檔案後，執行 <code>build</code> 資料夾中的執行檔，並指定設定檔來啟動 UE：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue.yaml`} />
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
        使用 <code>ueTun0</code> 進行 ICMP 測試：
      </p>

      <CodeBlock lang="bash" code={`ping -I ueTun0 8.8.8.8 -c 5`} />

      <p>預期的成功輸出：</p>

      <CodeBlock
        lang="bash"
        code={`PING 8.8.8.8 (8.8.8.8) from 10.60.0.1 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=3.90 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.84 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.07 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.62 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.618/3.881/4.067/0.152 ms`}
      />

      <p>現在，gNB 與 UE 都已成功執行。</p>
    </>
  )
}
