import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'free5GC'

export default function Page() {
  return (
    <>
      <h1 id="free5gc">free5GC</h1>

      <Callout type="Note">
        <p>
          更多 free5GC 的資訊，請參考 <A href="https://free5gc.org/">free5GC 官方網站</A>
        </p>
      </Callout>

      <H2 id="a-build-and-install-free5gc">A. 編譯與安裝 free5GC</H2>

      <p>
        請參考官方文件：<A href="https://free5gc.org/guide/3-install-free5gc/">安裝 free5GC</A>
      </p>

      <H2 id="b-start-free5gc">B. 啟動 free5GC</H2>

      <ol>
        <li>
          <p>設定參數</p>

          <ul>
            <li>
              <p>需要修改以下三個 YAML 檔案：</p>

              <ul>
                <li>~/free5gc/config/amfcfg.yaml</li>

                <li>~/free5gc/config/smfcfg.yaml</li>

                <li>~/free5gc/config/upfcfg.yaml</li>
              </ul>
            </li>

            <li>
              <p>~/free5gc/config/amfcfg.yaml</p>

              <p>
                將 <code>ngapIpList</code> 的 IP 從 <code>127.0.0.18</code> 改為你的對外 IP：
              </p>

              <CodeBlock
                lang="yaml"
                code={`ngapIpList:
  - <your export IP>`}
              />
            </li>

            <li>
              <p>~/free5gc/config/smfcfg.yaml</p>

              <p>
                將 N3 介面的 endpoints IP 從 <code>127.0.0.8</code> 改為你的對外 IP：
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
              <p>~/free5gc/config/upfcfg.yaml</p>

              <p>
                將 N6 介面的位址 IP 從 <code>127.0.0.8</code> 改為你的對外 IP：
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
          <p>確認已啟用 IP Forward</p>

          <p>如果你重新開機過，記得將下列指令中的網路介面設為你的對外網路介面後執行：</p>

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
            在 free5GC 中執行 <code>run.sh</code>
          </p>

          <CodeBlock lang="bash" code={`./run.sh`} />
        </li>
      </ol>

      <H2 id="c-create-a-subscriber-in-free5gc">C. 在 free5GC 中建立用戶</H2>

      <p>
        請參考官方文件：
        <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
          透過 Webconsole 建立用戶
        </A>
      </p>
    </>
  )
}
