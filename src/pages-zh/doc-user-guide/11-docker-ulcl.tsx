import { A, Callout, CodeBlock, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-docker-ulcl.png'

export const title = 'Docker ULCL 部署'

export default function Page() {
  return (
    <>
      <h1 id="docker-ulcl-deployment">Docker ULCL 部署</h1>

      <Callout type="Note">
        <p>ULCL 提供 Uplink Classifier，用來分流特定 DN 的流量。</p>
      </Callout>

      <H2 id="architecture-overview">架構總覽</H2>

      <p>
        在 ULCL 中，我們為目的地 <code>1.1.1.1/32</code> 定義了一條特定的流量路由。所有送往{' '}
        <code>1.1.1.1/32</code> 的流量都會經由 <code>gNB - I-UPF - DN</code> 路徑轉送，其他流量則會經由{' '}
        <code>gNB - I-UPF - PSA-UPF - DN</code> 轉送。
      </p>

      <p>以下是 ULCL 版本的部署方式：</p>

      <p>
        <Img src={img0} alt="free-ran-ue-docker-ulcl" />
      </p>

      <H2 id="a-prerequisites">A. 事前準備</H2>

      <ul>
        <li>
          <p>Docker：</p>

          <ul>
            <li>
              <p>安裝</p>

              <CodeBlock
                lang="bash"
                code={`sudo apt update
sudo apt install apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -
sudo add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable"
sudo apt update
sudo apt install docker-ce
sudo systemctl start docker
sudo docker --version`}
              />
            </li>

            <li>
              <p>Docker 群組（避免 sudo 問題）</p>

              <CodeBlock
                lang="bash"
                code={`sudo groupadd docker
sudo usermod -aG docker $USER
newgrp docker`}
              />
            </li>
          </ul>
        </li>

        <li>
          <p>gtp5g</p>

          <ul>
            <li>
              <p>套件</p>

              <CodeBlock
                lang="bash"
                code={`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev`}
              />
            </li>

            <li>
              <p>下載、編譯並安裝</p>

              <CodeBlock
                lang="bash"
                code={`git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`}
              />
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="b-optional-build-free-ran-ue-image">B.（選用）編譯 free-ran-ue 映像檔</H2>

      <p>
        如果想從原始碼編譯映像檔，才需要執行這個步驟；否則 compose 檔會從
        <A href="https://hub.docker.com/r/alonza0314/free-ran-ue/tags">docker hub</A> 拉取 latest tag
        的映像檔。也可以修改 compose 檔中的 tag 來指定版本。
      </p>

      <ul>
        <li>
          <p>下載（git clone）</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-compose.git`} />
        </li>

        <li>
          <p>
            下載原始碼並放在 <code>fru-compose</code> 目錄下
          </p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
git clone https://github.com/free-ran-ue/free-ran-ue`}
          />
        </li>

        <li>
          <p>
            在本機的 <code>fru-compose</code> 目錄下編譯映像檔
          </p>

          <CodeBlock lang="bash" code={`make`} />

          <p>
            編譯完成後，使用 <code>docker images</code> 指令確認映像檔，映像檔名稱會是{' '}
            <code>alonza0314/free-ran-ue:latest</code>。
          </p>
        </li>
      </ul>

      <H2 id="c-start-ulcl-compose">C. 啟動 ULCL Compose</H2>

      <p>下載 compose repo：</p>

      <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-compose`} />

      <p>啟動 compose：</p>

      <CodeBlock
        lang="bash"
        code={`cd fru-compose
docker compose -f docker-compose-ulcl.yaml up`}
      />

      <p>
        特定 UE 的路由請在 <code>fru-compose/config/ULCL/uerouting.yaml</code> 中設定。
      </p>

      <p>
        預設已為目的地 <code>1.1.1.1/32</code> 設定一條特定路徑。
      </p>

      <H2 id="d-ue">D. UE</H2>

      <p>
        docker compose 啟動後，可以進入 <code>ue</code> 容器來啟動 UE。
      </p>

      <ol>
        <li>
          <p>
            進入 <code>ue</code> 容器
          </p>

          <CodeBlock lang="bash" code={`docker exec -it ue bash`} />
        </li>

        <li>
          <p>啟動 UE</p>

          <CodeBlock lang="bash" code={`./free-ran-ue ue -c uecfg.yaml`} />
        </li>

        <li>
          <p>確認網路介面</p>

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
    TX packets 0  bytes 0 (0.0 B)
    TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`}
          />
        </li>

        <li>
          <p>應用</p>

          <p>
            至此整個部署已完成。網路介面 <code>ueTun0</code> 可用於任何應用，例如 ICMP / iperf。
          </p>
        </li>
      </ol>
    </>
  )
}
