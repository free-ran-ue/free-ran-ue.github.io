import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Docker 部署'

export default function Page() {
  return (
    <>
      <h1 id="docker-deployment">Docker 部署</h1>

      <Callout type="Note">
        <p>
          Docker 提供了另一種部署方式，可以在單一機器上部署 free5GC 與
          free-ran-ue，且不會產生任何網路設定衝突。
        </p>

        <p>free5GC 的 NF 映像檔，compose 會從 free5GC 的 Docker Hub 拉取最新版本。</p>
      </Callout>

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

      <H2 id="c-start-compose">C. 啟動 Compose</H2>

      <p>下載 compose repo：</p>

      <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-compose`} />

      <p>docker compose 共有四種：</p>

      <ul>
        <li>
          <p>基本 free-ran-ue</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose.yaml up`}
          />
        </li>

        <li>
          <p>Static NR-DC</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-dc-static.yaml up`}
          />
        </li>

        <li>
          <p>Dynamic NR-DC</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-dc-dynamic.yaml up`}
          />
        </li>

        <li>
          <p>Xn Handover</p>

          <CodeBlock
            lang="bash"
            code={`cd fru-compose
docker compose -f docker-compose-ho.yaml up`}
          />
        </li>
      </ul>

      <H2 id="d-only-dynamic-nr-dc-xn-handover-console">D.（僅限 Dynamic NR-DC / Xn Handover）Console</H2>

      <p>
        開啟瀏覽器，以 <code>config/fru-consolecfg.yaml</code> 中設定的 port 連線到主機（預設為{' '}
        <code>40104</code>）。
      </p>

      <p>gNB 的預設設定如下：</p>

      <ul>
        <li>
          <p>gNB-master：</p>

          <ul>
            <li>
              IP Address：<code>10.0.4.3</code>
            </li>

            <li>
              Port：<code>40104</code>
            </li>
          </ul>
        </li>

        <li>
          <p>gNB-secondary：</p>

          <ul>
            <li>
              IP Address：<code>10.0.4.5</code>
            </li>

            <li>
              Port：<code>40104</code>
            </li>
          </ul>
        </li>
      </ul>

      <p>Xn Handover 的 gNB 預設設定如下：</p>

      <ul>
        <li>
          <p>gNB-ho-1：</p>

          <ul>
            <li>
              IP Address：<code>10.0.4.3</code>
            </li>

            <li>
              Port：<code>40104</code>
            </li>
          </ul>
        </li>

        <li>
          <p>gNB-ho-2：</p>

          <ul>
            <li>
              IP Address：<code>10.0.4.5</code>
            </li>

            <li>
              Port：<code>40104</code>
            </li>
          </ul>
        </li>
      </ul>

      <p>
        console 的使用方式請參考：<A href="/doc-user-guide/07-console/">console</A>
      </p>

      <H2 id="e-ue">E. UE</H2>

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
