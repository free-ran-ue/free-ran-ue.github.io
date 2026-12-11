import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Helm 部署'

export default function Page() {
  return (
    <>
      <h1 id="helm-deployment">Helm 部署</h1>

      <Callout type="Note">
        <p>
          Helm 是 Kubernetes 的套件管理工具，可簡化應用程式的部署與管理。它使用「chart」（預先設定好的
          Kubernetes 資源範本）來定義、安裝及升級複雜的 Kubernetes 應用程式，讓多個 Kubernetes manifest
          能夠作為單一單元來管理。
        </p>
      </Callout>

      <H2 id="a-free5gc-helm">A. free5GC Helm</H2>

      <p>啟動 RAN/UE pod 之前，必須先讓 free5GC 的 NF pod 執行起來。</p>

      <p>
        請參考 <A href="https://free5gc.org/guide/7-free5gc-helm/">free5GC 官方使用指南</A> 安裝 free5GC 的
        microk8s 環境。
      </p>

      <p>該指南也涵蓋了後續步驟會用到的 Kubernetes 環境設定。</p>

      <H2 id="b-free-ran-ue-helm">B. free-ran-ue Helm</H2>

      <ul>
        <li>
          <p>下載 Helm chart</p>

          <CodeBlock lang="bash" code={`git clone https://github.com/free-ran-ue/fru-helm`} />
        </li>

        <li>
          <p>將 chart 安裝在與 free5GC 相同的 namespace 中</p>

          <CodeBlock lang="bash" code={`helm install -n free5gc fru ./fru-helm`} />

          <p>
            使用完畢後，可以用 <code>uninstall</code> 指令刪除 pod：
          </p>

          <CodeBlock lang="bash" code={`helm uninstall -n free5gc fru`} />
        </li>

        <li>
          <p>啟動 gNB</p>

          <p>pod 初始化完成後，gNB 會自動啟動並連線到核心網路。</p>
        </li>

        <li>
          <p>啟動 UE</p>

          <p>
            啟動 UE 之前，需要先在 free5GC 的 web console 中建立用戶，slice selection 使用預設值{' '}
            <code>01-010203</code>。
          </p>

          <ul>
            <li>
              <p>進入 pod</p>

              <CodeBlock
                lang="bash"
                code={`kubectl exec -it -n free5gc fru-freeranue-ue-xxxxxxxxxx-xxxxx -- sh`}
              />

              <p>pod 名稱可以透過以下指令取得：</p>

              <CodeBlock lang="bash" code={`kubectl get po -n free5gc`} />
            </li>

            <li>
              <p>啟動 UE</p>

              <CodeBlock lang="bash" code={`./free-ran-ue ue -c config/ue.yaml`} />
            </li>

            <li>
              <p>Ping 測試</p>

              <p>開啟另一個終端機並進入 pod</p>

              <CodeBlock lang="bash" code={`ping -I ueTun0 10.100.100.13`} />

              <p>
                <code>10.100.100.13</code> 是 PSA-UPF-1 預設的 N6 介面 IP。
              </p>

              <p>ping 成功即代表 Helm 部署完成！</p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="c-customized-gnb-and-ue-profile">C. 自訂 gNB 與 UE 設定</H2>

      <p>
        請參考：
        <A href="https://github.com/free-ran-ue/fru-helm/blob/main/values.yaml">fru-helm/values.yaml</A>
      </p>

      <Callout type="Caution">
        <p>
          如果自訂了 <code>values.yaml</code> 中的欄位，請確認其內容與 web console 中的用戶資料一致。
        </p>
      </Callout>
    </>
  )
}
