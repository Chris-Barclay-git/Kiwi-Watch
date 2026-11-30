import styles from './Disclaimer.module.css'

// A short notice at the bottom of the page. This app is a hobby project,
// so it must not look like an official warning system.
export function Disclaimer() {
  return (
    <footer className={styles.disclaimer}>
      <p className={styles.text}>
        Kiwi Watch is a hobby project, not an official warning source. In an
        emergency, follow{' '}
        <a href="https://www.civildefence.govt.nz" className={styles.link}>
          Civil Defence
        </a>{' '}
        advice and call 111.
      </p>
      <p className={styles.text}>
        Quake and volcano data comes from{' '}
        <a href="https://www.geonet.org.nz" className={styles.link}>
          GeoNet
        </a>
        . Plane positions come from{' '}
        <a href="https://opensky-network.org" className={styles.link}>
          The OpenSky Network
        </a>
        , ships from{' '}
        <a href="https://openwaters.io/ais/" className={styles.link}>
          Open Waters AIS
        </a>{' '}
        (with{' '}
        <a href="https://www.aishub.net" className={styles.link}>
          AISHub contributors
        </a>{' '}
        and{' '}
        <a href="https://aisstream.io" className={styles.link}>
          aisstream.io
        </a>
        ), and orbits from{' '}
        <a href="https://celestrak.org" className={styles.link}>
          CelesTrak
        </a>
        . Weather warnings are made freely available by{' '}
        <a href="https://www.metservice.com" className={styles.link}>
          MetService
        </a>{' '}
        under a{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          className={styles.link}
        >
          CC BY 4.0
        </a>{' '}
        licence.
      </p>
      {/* LINZ's own wording for their attribution */}
      <p className={styles.text}>
        Tides: this work is based on/includes{' '}
        <a
          href="https://www.linz.govt.nz/sea/tides/tide-predictions"
          className={styles.link}
        >
          Toitū Te Whenua Land Information New Zealand
        </a>{' '}
        data which are licensed by Toitū Te Whenua Land Information New Zealand
        for re-use under the{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          className={styles.link}
        >
          Creative Commons Attribution 4.0 International licence
        </a>
        . They are not official tide tables.
      </p>
    </footer>
  )
}
