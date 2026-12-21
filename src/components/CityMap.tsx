import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { divIcon } from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface CityMapProps {
  center?: [number, number]
  zoom?: number
  markers?: { lat: number; lng: number; label: string; color?: string }[]
  className?: string
}

export function CityMap({ center = [10.6778, 124.8006], zoom = 13, markers = [], className = '' }: CityMapProps) {
  return (
    <div className={`map-shell overflow-hidden rounded-2xl ${className}`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
        {markers.map((m, i) => (
          <Marker key={i} position={[m.lat, m.lng]} icon={divIcon({ className: 'map-pin', html: `<span style="background:${m.color ?? '#0b6bd6'}"></span>` })}>
            <Popup>{m.label}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
