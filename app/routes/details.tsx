import Header from "../components/header"
import Tag from "../components/tags"
import { Link, useParams } from "react-router"
import { useState, useEffect } from "react"
import PlaceMap from "../components/map"
import { categoriesFromKinds } from "../data/categories"
import { addRecentlyViewedPlace } from "../hooks/useRecentlyViewed"
import LogVisitButton from "../components/logVisitButton"
import { fetchPlaceDetails } from "../data/api"


// Technically it should be hidden through server proxy
const API_KEY = import.meta.env.VITE_OPENTRIPMAP_API_KEY

type GalleryImageProps = {
    alt?: string,
    src?: string
}

interface Address {
    city: string
    road: string,
    house: string,
    state: string,
    country: string,
    postcode: string,
    country_code: string,
    house_number: string,
    city_district: string,
    neighbourhood: string,
    state_district: string
}

interface WikipediaInfo {
    title: string,
    text: string,
    html: string
}

interface Preview {
    source: string,
    height: number,
    width: number
}

interface PlaceData {
    xid: string,
    name: string,
    description: string,
    address: Address,
    wikipedia_extracts: WikipediaInfo,
    preview: Preview,
    image?: string,
    kinds: string,
    point: Point
}

interface Point {
    lat: number,
    lon: number
}

function openDirections(place: PlaceData) {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser")
        return
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude
        const lon = position.coords.longitude
        const destination = `${place.point.lat},${place.point.lon}`

        const url = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lon}&destination=${destination}`;
        window.open(url, "_blank")
    }, (error) => {
        console.error("Error getting geolocation:", error)
        alert("Unable to retrieve your location. Please check your browser settings.")
    })
}

function PlaceImage({ alt, src }: GalleryImageProps) {
    return <img
        src={src?.replace(/\d+px/, "960px")}
        onError={(e) => { if (src && e.currentTarget.src !== src) e.currentTarget.src = src }}
        alt={alt ?? ""}
        className="w-full rounded-2xl bg-stone-200 object-cover lg:h-0 lg:flex-1"
    />
}

async function sharePlace(place: PlaceData) {
    const url = new URL(`/places/${place.xid}`, window.location.origin).toString();

    if (navigator.share) {
        try {
            await navigator.share({
                title: place.name,
                text: `Place details about ${place.name}`,
                url: url
            })
        }
        catch (error) {}
    }
    else {
        try {
            await navigator.clipboard.writeText(url)
            alert("Copied URL")
        }
        catch (error) {
            window.prompt(`Copy this link:`, url)
        }
    }
}

export default function Details() {
    const { xid } = useParams()
    const [place, setPlace] = useState<PlaceData | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [retryTick, setRetryTick] = useState(0)

    useEffect(() => {
        if (!xid) {
            setLoading(false)
            return
        }
        const controller = new AbortController()
        setLoading(true)
        setLoadError(false)
        fetchPlaceDetails(xid, controller.signal)
            .then((data) => {
                if (data) setPlace(data as PlaceData)
                else setLoadError(true)
                setLoading(false)
            })
            .catch((err) => {
                if ((err as Error).name === "AbortError") return
                setLoading(false)
                setLoadError(true)
                console.error("Error fetching place data")
            })
        return () => controller.abort()
    }, [xid, retryTick])

    // Record the place in "Recently viewed" once it has loaded successfully
    useEffect(() => {
        if (!place?.xid || !place.name) return
        addRecentlyViewedPlace({
            xid: place.xid,
            name: place.name,
            image: place.preview?.source,
            categories: categoriesFromKinds(place.kinds),
        })
    }, [place?.xid])


    const backLink = <Link to="/results" className="inline-block font-bold text-brand hover:underline">← Back to results</Link>

    if (loading || !place?.name) {
        return <>
            <Header />
            <main className="flex flex-col items-start gap-4 mt-8 px-6 w-full max-w-6xl mx-auto">
                <p role="status" className="text-xl font-bold">
                    {loading ? "Loading..." : loadError ? "Couldn't load this place." : "Place not found"}
                </p>
                {!loading && loadError && (
                    <button
                        type="button"
                        onClick={() => setRetryTick((n) => n + 1)}
                        className="rounded-full border-2 border-stone-300 bg-white px-4 py-2 text-sm font-bold hover:border-brand"
                    >
                        Try again
                    </button>
                )}
                {!loading && backLink}
            </main>
        </>
    }

    const address = [
        [place.address?.house_number, place.address?.road].filter(Boolean).join(" "),
        place.address?.city,
        place.address?.state,
        place.address?.postcode
    ].filter(Boolean).join(", ")

    const tags = place.kinds.split(",").map(kind => kind.replaceAll(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" "))

    return <>
        <Header />
        <main className="mt-4 mb-12 px-6 w-full max-w-6xl mx-auto">
            {backLink}
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <h1 className="text-3xl sm:text-4xl font-bold">{place.name}</h1>
                    {address && (
                        <p className="mt-2 text-stone-600"><span aria-hidden="true">📍 </span>{address}</p>
                    )}
                    <LogVisitButton place={{ xid: place.xid, name: place.name, image: place.preview?.source, lat: place.point?.lat, lon: place.point?.lon }} />
                    <section className="mt-6">
                        <h2 className="text-xl font-bold">Tags</h2>
                        <ul aria-label="Tags" className="mt-2 flex flex-row flex-wrap gap-2">
                            {tags.map((tag, index) => <li key={index}><Tag>{tag}</Tag></li>)}
                        </ul>
                    </section>
                    <ul className="mt-4 flex flex-row flex-wrap gap-2">
                        <LogVisitButton place={{ xid: place.xid, name: place.name, image: place.preview?.source, lat: place.point?.lat, lon: place.point?.lon}} />
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand bg-brand-dark text-white hover:bg-brand-dark/90 border-brand-dark "
                            onClick={() => openDirections(place)}
                        >
                        🗺️ Directions
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand bg-brand-dark text-white hover:bg-brand-dark/90 border-brand-dark "
                            onClick={() => sharePlace(place)}
                        >
                        🔗 Share
                        </button>
                    </ul>
                    <section className="mt-6">
                        <h2 className="text-xl font-bold">Tags</h2>
                        <ul aria-label="Tags" className="mt-2 flex flex-row flex-wrap gap-2">
                            {tags.map((tag, index) => <li key={index}><Tag>{tag}</Tag></li>)}
                        </ul>
                    </section>
                    <section className="mt-8">
                        <h2 className="text-xl font-bold">About</h2>
                        <p className="mt-2 leading-relaxed text-stone-700">
                            {place.wikipedia_extracts?.text ?? "No description available."}
                        </p>
                    </section>
                    <section className="mt-8">
                        <h2 className="text-xl font-bold">Map</h2>
                        <div className="mt-2 h-64 w-full overflow-hidden rounded-2xl border-2 border-stone-300 bg-white">
                            {place.point && Number.isFinite(place.point.lat) && Number.isFinite(place.point.lon) ? (
                                <PlaceMap
                                    lat={place.point.lat}
                                    lon={place.point.lon}
                                    name={place.name}
                                />
                            ) : (
                                <p className="flex h-full items-center justify-center text-sm text-stone-600">Map coordinates are unavailable.</p>
                            )}
                        </div>
                    </section>
                </div>
                {place.preview?.source && (
                    <figure className="flex h-full flex-col">
                        <PlaceImage src={place.preview.source} alt={`Photo of ${place.name}`} />
                        {place.image && (
                            <figcaption className="mt-2 text-sm text-stone-600">
                                Photo from <a href={place.image} target="_blank" rel="noreferrer" className="underline hover:text-brand">Wikimedia Commons</a>
                            </figcaption>
                        )}
                    </figure>
                )}
            </div>
        </main>
    </>
}
