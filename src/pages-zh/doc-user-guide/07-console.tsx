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
          這是 free-ran-ue 的管理工具。console 可用來查看 gNB 與 UE 的狀態，並手動觸發 UE 的 DC 與
          handover（Xn 或 N2）。
        </p>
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
              <p>若系統尚未安裝 node 與 yarn，請執行下列指令：</p>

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
make all`}
          />

          <p>
            編譯完成後，會在 <code>build</code> 資料夾中產生一個二進位執行檔以及前端靜態檔案。
          </p>
        </li>
      </ul>

      <H2 id="c-start-console">C. 啟動 Console</H2>

      <ul>
        <li>
          <p>修改 console 的設定檔：</p>

          <p>
            <code>YAML</code> 設定檔範本位於 <code>free-ran-ue/config/console.yaml</code>。
          </p>

          <p>port 欄位為存取 console 頁面時所使用的連接埠。</p>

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
            設定好 <code>YAML</code> 檔案後，執行 <code>build</code> 資料夾中的執行檔，並指定設定檔來啟動
            console：
          </p>

          <CodeBlock lang="bash" code={`./build/free-ran-ue console -c config/console.yaml`} />
        </li>
      </ul>

      <H2 id="d-access-console">D. 存取 Console</H2>

      <p>
        開啟瀏覽器，以主機的 IP 加上 <code>YAML</code> 檔案中設定的連接埠進行存取。
      </p>

      <p>你會看到如下的頁面：</p>

      <p>
        <Img src={img0} alt="free-ran-ue-console-login" />
      </p>

      <p>輸入帳號與密碼：</p>

      <ul>
        <li>
          帳號（username）：<code>admin</code>
        </li>

        <li>
          密碼（password）：<code>free-ran-ue</code>
        </li>
      </ul>

      <p>
        接著會看到 dashboard（儀表板）。它會彙整線上的 gNB、RAN UE、已啟用 DC 的 UE 以及 Xn UE 數量，radio map
        則會顯示每個已加入的 gNB 及其 UE（此截圖是在兩個 gNB 都已加入、且 UE 已啟用 DC 後擷取的）：
      </p>

      <p>
        <Img src={img1} alt="free-ran-ue-dashboard" />
      </p>

      <H2 id="e-add-gnb">E. 新增 gNB</H2>

      <p>進入 gNB 頁面。在加入任何 gNB 之前，頁面是空的：</p>

      <p>
        <Img src={img2} alt="free-ran-ue-gNB" />
      </p>

      <p>
        點擊 <code>Add gNB</code> 按鈕，並依照設定檔輸入目標 gNB 的 API IP 與連接埠：
      </p>

      <p>
        <Img src={img3} alt="free-ran-ue-gNB-add" />
      </p>

      <p>
        新增成功後，該 gNB 會以卡片形式顯示，並列出其位址、PLMN 與 UE 數量。點擊卡片上的 <code>Open</code>{' '}
        即可進入該 gNB 的資訊頁面：
      </p>

      <p>
        <Img src={img4} alt="free-ran-ue-gNB-add-success" />
      </p>

      <H2 id="f-ue">F. UE</H2>

      <p>
        在 UE 頁面中，可以看到每個連線至 gNB 的 UE，以及在 secondary gNB 上作為 Xn UE 服務的
        UE。可使用篩選框依 IMSI 或 gNB 名稱搜尋。
      </p>

      <ul>
        <li>
          <p>RAN UEs 列表代表透過 gNB 建立的基本 UE 連線，並會顯示是否已啟用 DC：</p>

          <p>
            <Img src={img5} alt="free-ran-ue-ran-ue" />
          </p>
        </li>

        <li>
          <p>Xn UEs 列表代表在 secondary gNB 上的 DC UE 連線（此截圖是在啟用 DC 後擷取的）：</p>

          <p>
            <Img src={img6} alt="free-ran-ue-xn-ue" />
          </p>
        </li>
      </ul>
    </>
  )
}
