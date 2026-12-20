import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, Dialog, Input } from 'oryn-ui'
import { DialogContent, DialogTitle, DialogTrigger } from 'oryn-ui/dialog'
import { Drawer } from 'oryn-ui/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'oryn-ui/dropdown-menu'
import { Chart } from 'oryn-ui/chart'
import 'oryn-ui/styles.css'

function Fixture() {
  const [drawer, setDrawer] = useState(false)
  const [validated, setValidated] = useState(false)
  return (
    <main className="mx-auto max-w-lg space-y-5 p-4">
      <Button onClick={() => setDrawer(true)}>Open account drawer</Button>
      <Drawer isOpen={drawer} onClose={() => setDrawer(false)} title="Account" position="bottom">
        <Dialog>
          <DialogTrigger>Open details</DialogTrigger>
          <DialogContent>
            <DialogTitle>Details</DialogTitle>
            <Button>Details action</Button>
            <DropdownMenu>
              <DropdownMenuTrigger>Detail options</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Copy incident number</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </DialogContent>
        </Dialog>
      </Drawer>
      <form onSubmit={(event) => { event.preventDefault(); setValidated(true) }}>
        <label htmlFor="account-email">Work email</label>
        <Input type="email" required id="account-email" />
        <Button type="submit">Save account</Button>
        {validated && <p role="status">Account saved</p>}
      </form>
      <Chart title="Account activity" summary="Activity dropped in February." unit="%"
        data={[{ label: 'Jan', value: 2 }, { label: 'Feb', value: -4 }]} />
    </main>
  )
}

const root = document.getElementById('fixture')
if (root) createRoot(root).render(<Fixture />)
