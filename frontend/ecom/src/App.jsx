
import './App.css'
import router from "./router/routes"
import {Toaster} from "react-hot-toast"
import {RouterProvider} from "react-router-dom"

function App() {

  return (
    <>
    <RouterProvider router={router}
    future={{
          v7_startTransition: true,
        }}
     />
     <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#21110E',
            color: '#EDEFEB',
          },
        }}
      />
    </>
  )
}

export default App
