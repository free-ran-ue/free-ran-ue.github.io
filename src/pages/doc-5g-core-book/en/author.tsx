import { A } from '@/components/doc'

export const title = 'About the Author'

export default function Page() {
  return (
    <>
      <h1 id="about-the-author">About the Author</h1>

      <div className="author-intro">
        <div>
          <img src="https://avatars.githubusercontent.com/u/102594269?v=4" alt="alonza" />
          <div className="author-info">
            <h2 id="feng-tu-alonza">
              <A href="https://alonza0314.github.io/">Feng Tu (Alonza)</A>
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
            Hi, I'm Feng Tu (Alonza), currently working as a Software Engineer at{' '}
            <A href="https://www.saviah.com/en">Saviah Technologies</A>, and I'm also a core maintainer of{' '}
            <A href="https://free5gc.org">free5GC</A>.
          </p>

          <p>
            During my journey of learning and researching 5G, I found that many beginners face the same
            challenge: not knowing where to start. Therefore, I decided to compile my learning process and
            practical experience into this book, hoping to help more people quickly enter the world of 5G.
          </p>
        </div>
      </div>

      <div className="author-intro">
        <div>
          <img src="https://avatars.githubusercontent.com/u/123147937?v=4" alt="kiki" />
          <div className="author-info">
            <h2 id="yung-chi-huang-kiki">
              <A href="https://ki225.github.io/">Yung-Chi Huang (Kiki)</A>
            </h2>
            <div className="exp">
              <p>BS @ NCU</p>
            </div>
          </div>
        </div>

        <div className="description">
          <p>
            Hi, I'm Kiki! I’m currently a bachelor’s student who got into networking through cloud
            technologies. After being introduced to 5G in my senior year, I decided to dive deeper into the
            field in graduate school.
          </p>

          <p>
            When I first started learning 5G, I honestly felt quite lost and didn’t know where to begin.
            Therefore, I hope this book provides a clearer direction for anyone looking to learn 5G with{' '}
            <A href="https://free5gc.org">free5GC</A>, making the journey a little easier for beginners—just
            like I once needed.
          </p>
        </div>
      </div>
    </>
  )
}
