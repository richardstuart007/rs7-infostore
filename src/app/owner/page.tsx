//==============================================================================================
//  1) DESCRIPTION
//    Page — the /owner index: a rs7-shared OwnerPage with Logging, Cache and Session
//    Storage tabs.
//==============================================================================================

import OwnerPage from 'rs7-shared/OwnerPage'
import OwnerTableLogging from 'rs7-shared/OwnerTableLogging'
import OwnerTableCache from 'rs7-shared/OwnerTableCache'
import OwnerTableSessionStorage from 'rs7-shared/OwnerTableSessionStorage'

export default function Page() {
  return (
    <OwnerPage
      tabs={[
        { label: 'Logging', content: <OwnerTableLogging /> },
        { label: 'Cache', content: <OwnerTableCache /> },
        { label: 'Session Storage', content: <OwnerTableSessionStorage /> },
      ]}
    />
  )
}
