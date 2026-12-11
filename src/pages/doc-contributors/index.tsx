import { A, Callout, Table } from '@/components/doc'

export const title = 'Contributors'

export default function Page() {
  return (
    <>
      <h1 id="contributors">Contributors</h1>

      <Callout type="Note">
        <p>This is our contributors list. It is welcome for everyone to contribute.</p>

        <p>
          Feel free to open <strong>PULL REQUEST</strong> at free-ran-ue.
        </p>
      </Callout>

      <Table>
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Contributor</th>
            <th>Affiliation</th>
            <th>Github Account</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <img
                src="https://avatars.githubusercontent.com/u/102594269?v=4"
                width="120"
                height="120"
                alt="alonza"
              />
            </td>
            <td>Alonza Tu</td>
            <td>
              Develop Relations Manager @ Saviah
              <br />
              TSC @ free5GC
            </td>
            <td>
              <A href="https://github.com/Alonza0314">Alonza0314</A>
            </td>
          </tr>

          <tr>
            <td>
              <img
                src="https://avatars.githubusercontent.com/u/121681451?v=4"
                width="120"
                height="120"
                alt="Lily"
              />
            </td>
            <td>Lily Wu</td>
            <td>SWE @ Google</td>
            <td>
              <A href="https://github.com/lilywuuuuu">lilywuuuuu</A>
            </td>
          </tr>

          <tr>
            <td>
              <img
                src="https://avatars.githubusercontent.com/u/88235963?v=4"
                width="120"
                height="120"
                alt="Dan"
              />
            </td>
            <td>Dan Hsieh</td>
            <td>M.S. @ NYCU</td>
            <td>
              <A href="https://github.com/d11nn">Dan</A>
            </td>
          </tr>

          <tr>
            <td>
              <img
                src="https://avatars.githubusercontent.com/u/123147937?v=4"
                width="120"
                height="120"
                alt="Kiki"
              />
            </td>
            <td>Kiki Huang</td>
            <td>B.S. @ NCU</td>
            <td>
              <A href="https://github.com/ki225">ki225</A>
            </td>
          </tr>

          <tr>
            <td>
              <img
                src="https://avatars.githubusercontent.com/u/131848989?s=400&u=75789bcfc8a15c6ccbd44f2e19e407acfa1efc34&v=4"
                width="120"
                height="120"
                alt="solar224"
              />
            </td>
            <td>YU-CHEN CHAN</td>
            <td>M.S. @ NYCU</td>
            <td>
              <A href="https://github.com/solar224">solar224</A>
            </td>
          </tr>
        </tbody>
      </Table>
    </>
  )
}
