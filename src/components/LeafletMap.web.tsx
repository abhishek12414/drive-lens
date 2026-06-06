import React, { useRef, useEffect, useCallback } from "react";
import { StyleSheet, View } from "react-native";

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  subtitle: string;
  color: string;
  type: "driver" | "event";
}

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  markers: MapMarker[];
  onMarkerPress?: (id: string) => void;
  onMapPress?: () => void;
}

function buildHTML(lat: number, lng: number): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%}
.driver-popup .popup-title{font-weight:700;font-size:14px;margin-bottom:2px}
.driver-popup .popup-sub{font-size:12px;color:#555}
.user-pulse{width:20px;height:20px;border-radius:50%;background:rgba(32,138,239,0.3);border:3px solid #208AEF;animation:pulse 2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(32,138,239,0.4)}70%{box-shadow:0 0 0 12px rgba(32,138,239,0)}100%{box-shadow:0 0 0 0 rgba(32,138,239,0)}}
</style>
</head>
<body>
<div id="map"></div>
<script>
var map=L.map('map',{zoomControl:true}).setView([${lat},${lng}],14);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,
  attribution:'© OpenStreetMap'
}).addTo(map);

var userIcon=L.divIcon({className:'',html:'<div class="user-pulse"></div>',iconSize:[20,20],iconAnchor:[10,10]});
var userMarker=L.marker([${lat},${lng}],{icon:userIcon,zIndex:1000}).addTo(map);
userMarker.bindPopup('<b>You are here</b>');

var markersLayer=L.layerGroup().addTo(map);

function makeIcon(color,type){
  var size=type==='driver'?12:10;
  return L.divIcon({
    className:'',
    html:'<div style="width:'+size*2+'px;height:'+size*2+'px;border-radius:50%;background:'+color+';border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>',
    iconSize:[size*2,size*2],
    iconAnchor:[size,size]
  });
}

function updateMarkers(markers){
  markersLayer.clearLayers();
  markers.forEach(function(m){
    var icon=makeIcon(m.color,m.type);
    var marker=L.marker([m.latitude,m.longitude],{icon:icon});
    marker.bindPopup('<div class="driver-popup"><div class="popup-title">'+m.title+'</div><div class="popup-sub">'+m.subtitle+'</div></div>');
    marker.on('click',function(){
      window.parent.postMessage(JSON.stringify({type:'markerPress',markerId:m.id}),'*');
    });
    markersLayer.addLayer(marker);
  });
}

function updateUserLocation(lat,lng){
  userMarker.setLatLng([lat,lng]);
}

map.on('click',function(){
  window.parent.postMessage(JSON.stringify({type:'mapPress'}),'*');
});

window.addEventListener('message',function(e){
  try{
    var d=JSON.parse(e.data);
    if(d.action==='updateMarkers') updateMarkers(d.markers);
    if(d.action==='updateUserLocation') updateUserLocation(d.lat,d.lng);
  }catch(err){}
});

window.updateMarkers=updateMarkers;
window.updateUserLocation=updateUserLocation;
<\/script>
</body>
</html>`;
}

export default function LeafletMap({
  latitude,
  longitude,
  markers,
  onMarkerPress,
  onMapPress,
}: LeafletMapProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const readyRef = useRef(false);

  const sendToIframe = useCallback((data: object) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(JSON.stringify(data), "*");
    }
  }, []);

  useEffect(() => {
    if (readyRef.current) {
      sendToIframe({ action: "updateMarkers", markers });
    }
  }, [markers, sendToIframe]);

  useEffect(() => {
    if (readyRef.current) {
      sendToIframe({ action: "updateUserLocation", lat: latitude, lng: longitude });
    }
  }, [latitude, longitude, sendToIframe]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "markerPress" && onMarkerPress) {
          onMarkerPress(data.markerId);
        } else if (data.type === "mapPress" && onMapPress) {
          onMapPress();
        }
      } catch {}
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onMarkerPress, onMapPress]);

  const html = buildHTML(latitude, longitude);

  return (
    <View style={styles.container}>
      <iframe
        ref={iframeRef as any}
        srcDoc={html}
        style={{ width: "100%", height: "100%", border: "none" } as any}
        onLoad={() => {
          readyRef.current = true;
          sendToIframe({ action: "updateMarkers", markers });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});