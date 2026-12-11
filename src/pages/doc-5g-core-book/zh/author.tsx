import { A } from '@/components/doc'

export const title = '作者介紹'

export default function Page() {
  return (
    <>
      <h1 id="作者介紹">作者介紹</h1>

      <div className="author-intro">
        <div>
          <img src="https://avatars.githubusercontent.com/u/102594269?v=4" alt="alonza" />
          <div className="author-info">
            <h2 id="杜峯-alonza">
              <A href="https://alonza0314.github.io/">杜峯 Alonza</A>
            </h2>
            <div className="exp">
              <p>SE @ Saviah</p>

              <p>Committer @ free5GC</p>

              <p>PTRA @ Academia Sinica</p>

              <p>MS @ NYCU</p>
            </div>
          </div>
        </div>

        <div className="description">
          <p>
            Hi 我是杜峯，目前為軟體工程師任職於 <A href="https://www.saviah.com/en">Saviah Technologies</A>
            ，同時也是 <A href="https://free5gc.org">free5GC</A> 的主要維護者。
          </p>

          <p>
            在學習和研究 5G
            的過程中，我發現許多初學者都面臨著同樣的困境：無從下手。因此，我決定整理自己的學習過程和實戰經驗，寫成這本書，希望幫助更多人快速進入
            5G 的世界。
          </p>
        </div>
      </div>

      <div className="author-intro">
        <div>
          <img src="https://avatars.githubusercontent.com/u/123147937?v=4" alt="kiki" />
          <div className="author-info">
            <h2 id="黃詠綺-kiki">
              <A href="https://ki225.github.io/">黃詠綺 Kiki</A>
            </h2>
            <div className="exp">
              <p>BS @ NCU</p>
            </div>
          </div>
        </div>

        <div className="description">
          <p>
            嗨我是詠綺～我在大學期間因為雲端產業而對網路相關技術產生興趣，後來在大四的時候接觸到
            5G，並決定碩班要繼續鑽研這個領域。
          </p>

          <p>
            記得剛開始學 5G
            真的超迷茫，面對海量的知識點完全不知道該從哪裡下手。所以希望能藉由這本書，讓更多想透過{' '}
            <A href="https://free5gc.org">free5GC</A> 了解 5G 的人有一個更有系統的學習方向！
          </p>
        </div>
      </div>
    </>
  )
}
