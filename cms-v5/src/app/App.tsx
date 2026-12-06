import { BrowserRouter } from "react-router";
import { MdvToaster } from "@/components/mdv";
import { CmsStoreProvider } from "@/data/store";
import { AppRoutes } from "./routes";

export function App() {
    const basename = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "") || "/";
    return (
        <CmsStoreProvider>
            <BrowserRouter basename={basename}>
                <AppRoutes />
                <MdvToaster />
            </BrowserRouter>
        </CmsStoreProvider>
    );
}
