import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = '第 8 章：free5GC 部署實戰'

export default function Page() {
  return (
    <>
      <h1 id="第-8-章free5gc-部署實戰">第 8 章：free5GC 部署實戰</h1>

      <p>
        free5GC 的<A href="https://free5gc.org">官方網站</A> 提供了一系列的部署教學，這邊會針對實體機（包含
        VM）部署以及 Docker 容器虛擬化部署方式做講解，希望透過解說如何設定 NF
        的設定檔以及正確的編譯方式讓讀者不只學會單純的部署，進一步了解設定這些值的原因，使得未來再使用 free5GC
        做相關研究時可以更輕鬆的調整部署方式。
      </p>

      <Callout type="Note">
        <p>本書預設環境皆為 Ubuntu 24.04</p>
      </Callout>

      <H2 id="81-gtp5g-核心模組安裝">8.1 GTP5G 核心模組安裝</H2>

      <H3 id="811-gtp5g-安裝">8.1.1 GTP5G 安裝</H3>

      <p>
        gtp5g 的 Linux 核心模組是 free5GC 部署中非常關鍵的一個環節。無論是使用實體機（包含 VM）部署、以 Docker
        方式啟動 UPF，甚至未來採用更進階的 K8s 架構，我們都必須先在<strong>實際承載 UPF 流量的主機</strong>
        上安裝 gtp5g（包含運行 UPF 容器的宿主機）。
      </p>

      <p>
        原因在於：gtp5g 是一個安裝在 Linux kernel 內的模組，UPF 本身並不直接處理所有 GTP-U
        封包，而是透過呼叫這個核心模組來完成封包的封裝、解封與轉送。
      </p>

      <ol>
        <li>
          <p>安裝相關包</p>

          <CodeBlock
            lang="bash"
            code={`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev`}
          />
        </li>

        <li>
          <p>安裝 GTP5G</p>

          <CodeBlock
            lang="bash"
            code={`git clone -b v0.9.14 https://github.com/free5gc/gtp5g.git
cd gtp5g
make
sudo make install`}
          />
        </li>
      </ol>

      <H3 id="812-封包轉送">8.1.2 封包轉送</H3>

      <p>
        有鑑於我們會需要核心模組直接幫我們轉送資料平面的封包，因此我們需要在運行 UPF 的主機上開啟 IP Forward
        的功能。
      </p>

      <ol>
        <li>
          <p>關閉防火牆</p>

          <CodeBlock
            lang="bash"
            code={`sudo systemctl stop ufw
sudo systemctl disable ufw`}
          />
        </li>

        <li>
          <p>開啟轉送功能</p>

          <p>
            這邊需要注意第二個指令的<code>dn_interface</code>欄位需要替換成主機對外網卡的名稱
          </p>

          <CodeBlock
            lang="bash"
            code={`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <dn_interface> -j MASQUERADE
sudo iptables -A FORWARD -p tcp -m tcp --tcp-flags SYN,RST SYN -j TCPMSS --set-mss 1400`}
          />
        </li>
      </ol>

      <H2 id="82-實體機部署包含-vm-部署">8.2 實體機部署（包含 VM 部署）</H2>

      <H3 id="821-安裝-go-語言">8.2.1 安裝 Go 語言</H3>

      <Callout type="Note">
        <p>目前 free5GC 官方使用的 Go 版本是 1.26.2</p>
      </Callout>

      <ol>
        <li>
          <p>安裝 Go</p>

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
          <p>確認安裝</p>

          <CodeBlock lang="bash" code={`go version`} />

          <p>如果可以看到版本號，就代表安裝成功了！</p>
        </li>
      </ol>

      <H3 id="822-取得並編譯-free5gc-源碼">8.2.2 取得並編譯 free5GC 源碼</H3>

      <ol>
        <li>
          <p>從 Github 取得官方源碼</p>

          <CodeBlock
            lang="bash"
            code={`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc`}
          />

          <Callout type="Note">
            <p>
              -j <code>nproc</code> 的參數是希望使用平行加速的方式下載！
            </p>

            <p>
              --recursive 的參數是用來下載除了 free5GC 這個專案包裡面的程式碼以外，其他以子模組方式存在的 NF
            </p>
          </Callout>
        </li>

        <li>
          <p>編譯</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc
make`}
          />
        </li>

        <li>
          <p>修改設定檔</p>

          <p>
            在將 free5GC 跑起來之前，我們有三個 NF
            的設定檔需要做修改，分別是：AMF、SMF、UPF，修改的目的是讓跑起來的核心網路可以被外面的 gNB 連上。
          </p>

          <ul>
            <li>
              <p>AMF（~/free5gc/config/amfcfg.yaml）</p>

              <p>
                將 <code>ngapIpList</code> 換成部署機器的對外網卡 IP，目的是要讓 gNB 可以透過這個 IP 對 AMF
                做連線。
              </p>

              <CodeBlock
                lang="yaml"
                code={`ngapIpList:
  - <your export IP>`}
              />
            </li>

            <li>
              <p>SMF（~/free5gc/config/smfcfg.yaml）</p>

              <p>
                將 <code>interfaces</code> 中為 N3 的端點 IP 換成 UPF 開給 gNB 資料平面的網卡 IP，使得 SMF
                可以告知 gNB 要對哪個 IP 做資料平面的連線。
              </p>

              <CodeBlock
                lang="yaml"
                code={`interfaces:
  - interfaceType: N3
    endpoints:
      - <your export IP>`}
              />
            </li>

            <li>
              <p>UPF（~/free5gc/config/upfcfg.yaml）</p>

              <p>
                將 <code>gtpu</code> 中的 <code>ifList</code> 換成 UPF 對外網卡的 IP，使 gNB 可以透過這個 IP
                與 UPF 做連線。
              </p>

              <CodeBlock
                lang="yaml"
                code={`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: <your export IP>`}
              />
            </li>
          </ul>
        </li>

        <li>
          <p>執行</p>

          <p>完成設定檔的修改後，就可以使用在 free5GC 專案下的執行腳本來一鍵啟動整個核網。</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc
./run.sh`}
          />

          <p>在跑起來之後會看到很多的日誌記錄，如果沒有看到 ERROR 的記錄，就代表成功啟動了一個核心網路！</p>
        </li>
      </ol>

      <H2 id="83-docker-容器虛擬化部署">8.3 Docker 容器虛擬化部署</H2>

      <p>
        free5GC 除了實體執行以外，亦提供了 Docker 的 Compose
        檔案讓使用者可以快速執行核網，同時又分為兩種情況：使用官方鏡像、自己本地建構鏡像。
      </p>

      <Callout type="Caution">
        <p>
          使用前請透過 <A href="https://docs.docker.com/engine/install/">Docker官網</A> 安裝 Docker Engine
        </p>
      </Callout>

      <H3 id="831-使用官方鏡像">8.3.1 使用官方鏡像</H3>

      <ol>
        <li>
          <p>取得 free5GC 的 Compose 專案</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free5gc/free5gc-compose`} />
        </li>

        <li>
          <p>執行 Compose 啟動</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
docker compose -f docker-compose.yaml up`}
          />

          <p>等待鏡像拉取完成後就會自動啟動整個核網，核網中的每一 NF 都會是由一個容器運行。</p>
        </li>

        <li>
          <p>結束 Compose</p>

          <p>
            這邊可以直接按 Ctrl+c，然後會看到容器停止的畫面，但仍然需要使用 <code>down</code> 指令完全關閉
            Compose。
          </p>

          <CodeBlock lang="bash" code={`docker compose -f docker-compose.yaml down`} />
        </li>
      </ol>

      <H3 id="832-本地自建鏡像">8.3.2 本地自建鏡像</H3>

      <ol>
        <li>
          <p>取得 free5GC 的 Compose 專案</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free5gc/free5gc-compose`} />
        </li>

        <li>
          <p>
            進入 <code>base</code> 目錄後取得想要建構鏡像的 free5GC 源碼
          </p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose/base
git clone -j \`nproc\` --recursice https://github.com/free5gc/free5gc`}
          />
        </li>

        <li>
          <p>
            使用 <code>make</code> 指令建構鏡像
          </p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
make all`}
          />
        </li>

        <li>
          <p>使用本地鏡像執行 Compose</p>

          <CodeBlock
            lang="bash"
            code={`cd free5gc-compose
docker compose -f docker-compose-build.yaml up`}
          />
        </li>

        <li>
          <p>結束 Compose</p>

          <CodeBlock lang="bash" code={`docker compose -f docker-compose-build.yaml down`} />
        </li>
      </ol>

      <H2 id="84-本章小結">8.4 本章小結</H2>

      <p>
        本章從實作角度帶著讀者完成一次完整的 free5GC 部署流程。首先，我們說明了為什麼必須在實際承載 UPF
        流量的主機上安裝 gtp5g 核心模組，並示範如何啟用 IP Forward 與基本的 NAT/MTU 設定，讓 UPF
        能夠正確轉送使用者面封包。接著，我們介紹了在實體機（或 VM）環境中安裝 Go、取得並編譯 free5GC
        原始碼，以及調整 AMF/SMF/UPF 設定檔中與外部 gNB 連線相關的關鍵欄位，最後透過 <code>run.sh</code>{' '}
        一鍵啟動整個核心網。
      </p>

      <p>
        在此基礎上，本章也示範了如何使用 Docker Compose 以官方鏡像或本地自行建構的鏡像啟動
        free5GC，讓讀者可以依照自身需求選擇「裸機部署」或「容器化部署」兩種方式。掌握了這些步驟與背後的原因之後，你應該已經能夠在自己的實驗環境中反覆重建與調整
        free5GC，作為後續進一步研究 RAN、UE 或進階網路場景的基礎。
      </p>
    </>
  )
}
