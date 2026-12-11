import { Callout, CodeBlock, H2, Table } from '@/components/doc'

export const title = 'frush'

export default function Page() {
  return (
    <>
      <h1 id="frush">frush</h1>

      <Callout type="Note">
        <p>
          frush（free-ran-ue + shell）是一個類似 Bash 的互動式 shell，提供便利的介面來操作 free-ran-ue，並驗證
          5G 核心網路 free5GC 的行為。
        </p>
      </Callout>

      <p>
        除了使用 free-ran-ue 完整啟動 gNB/UE 模擬器之外，如果不想費工夫建立 UE 網路介面，只想快速驗證 UE 建立
        PDU Session 後資料平面是否正常運作，frush 是很好的選擇，可以讓你在本機快速驗證核心網路的功能。
      </p>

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
      </ul>

      <H2 id="b-configure-free5gc">B. 設定 free5GC</H2>

      <ol>
        <li>
          <p>下載並編譯 free5GC</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make all`}
          />
        </li>

        <li>
          <p>修改 NF 設定：</p>

          <Callout type="Note">
            <p>
              這裡部署的是 local mode 的 free5GC，因此將 N3 介面的 IP 改為 <code>127.0.0.1</code>。
            </p>
          </Callout>

          <ul>
            <li>
              <p>~/free5gc/config/smfcfg.yaml</p>

              <p>
                將 N3 介面的 endpoints IP 從 <code>127.0.0.8</code> 改為 <code>127.0.0.1</code>：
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
                將 N6 介面的位址 IP 從 <code>127.0.0.8</code> 改為 <code>127.0.0.1</code>：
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
./bin/webconsole`}
          />

          <Callout type="Important">
            <p>不需要在 webconsole 中新增用戶，frush 可以代勞。</p>
          </Callout>
        </li>
      </ol>

      <H2 id="c-frush">C. frush</H2>

      <ol>
        <li>
          <p>下載並編譯 frush</p>

          <CodeBlock
            lang="bash"
            code={`git clone https://github.com/free-ran-ue/frush
cd frush
make`}
          />
        </li>

        <li>
          <p>
            執行（在 <code>frush</code> 目錄下）
          </p>

          <CodeBlock lang="bash" code={`./frush`} />
        </li>

        <li>
          <p>支援的指令</p>

          <Table>
            <thead>
              <tr>
                <th>frush 指令</th>
                <th>參數</th>
                <th>說明</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>help</td>
                <td>-</td>
                <td>顯示說明</td>
              </tr>

              <tr>
                <td>exit</td>
                <td>-</td>
                <td>離開</td>
              </tr>

              <tr>
                <td>add</td>
                <td>-</td>
                <td>在 free5GC 的 webconsole 新增一個用戶</td>
              </tr>

              <tr>
                <td>delete</td>
                <td>-</td>
                <td>從 free5GC 的 webconsole 刪除一個用戶</td>
              </tr>

              <tr>
                <td>status</td>
                <td>-</td>
                <td>顯示 gNB 與 UE 的狀態</td>
              </tr>

              <tr>
                <td>gnb</td>
                <td>-</td>
                <td>啟動 gNB</td>
              </tr>

              <tr>
                <td>reg</td>
                <td>-</td>
                <td>將 UE 註冊到 free5GC</td>
              </tr>

              <tr>
                <td>dereg</td>
                <td>-</td>
                <td>將 UE 取消註冊</td>
              </tr>

              <tr>
                <td>ping</td>
                <td>{'{IP}'}</td>
                <td>Ping DN；若未提供 DN，則 ping 1.1.1.1 與 8.8.8.8</td>
              </tr>
            </tbody>
          </Table>
        </li>
      </ol>

      <H2 id="d-example">D. 範例</H2>

      <p>一般使用時，可以依照以下流程執行 frush：</p>

      <ol>
        <li>
          <code>add</code>：新增用戶
        </li>

        <li>
          <code>gnb</code>：啟動 gNB
        </li>

        <li>
          <code>reg</code>：註冊 UE
        </li>

        <li>
          <code>ping</code>：確認資料平面
        </li>

        <li>
          <code>dereg</code>：取消註冊 UE
        </li>

        <li>
          <code>delete</code>：刪除用戶
        </li>

        <li>
          <code>exit</code>：離開 frush
        </li>
      </ol>

      <p>
        任何時候都可以使用 <code>status</code> 指令查看 gNB 與 UE 的狀態。
      </p>
    </>
  )
}
