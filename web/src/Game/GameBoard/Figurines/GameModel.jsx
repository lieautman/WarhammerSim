import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { selectModel, selectUnit } from "../../GameState/ArmySlice";
import { Tooltip } from "@mui/material";

const imageSearches = new Map();
const CYLINDER_SEGMENT_COUNT = 24;

const searchModelImage = (name) => {
  if (!imageSearches.has(name)) {
    const params = new URLSearchParams({
      q: name,
      license: "cc0,pdm,by,by-sa",
      page_size: "1"
    });
    const request = fetch(
      `https://api.openverse.org/v1/images/?${params.toString()}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Image search failed (HTTP ${response.status}).`);
        }
        return response.json();
      })
      .then((result) => {
        const image = result.results && result.results[0];
        if (!image || !(image.thumbnail || image.url)) {
          throw new Error("Image search returned no matching images.");
        }
        return {
          url: image.thumbnail || image.url,
          attribution: {
            creator: image.creator,
            license: image.license,
            licenseUrl: image.license_url,
            sourceUrl: image.foreign_landing_url
          }
        };
      });

    imageSearches.set(name, request);
    request.catch(() => imageSearches.delete(name));
  }

  return imageSearches.get(name);
};

function GameModel({
  modelId,
  unitId,
  armyId,
  zoom,
  movement,
  baseWidth,
  baseHeight,
  X,
  Y,
  isSelected,
  name,
  setIsMovingModels,
  startModelMove,
  unitAnchor,
  setHoveredModel,
  color,
  selectedColor,
  is3D
}) {
  const dispatch = useDispatch();
  const [imageUrl, setImageUrl] = useState("");
  const [imageAttribution, setImageAttribution] = useState(null);
  const [imageSearchError, setImageSearchError] = useState("");
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const baseDepth = 0.5 * 10 * zoom;
  const modelBaseWidth = baseWidth * 10 * zoom;
  const modelBaseHeight = baseHeight * 10 * zoom;
  const radiusX = modelBaseWidth / 2;
  const radiusY = modelBaseHeight / 2;
  const circumference =
    Math.PI *
    (3 * (modelBaseWidth + modelBaseHeight) -
      Math.sqrt(
        (3 * modelBaseWidth + modelBaseHeight) *
          (modelBaseWidth + 3 * modelBaseHeight)
      ));
  const cylinderSegmentWidth = circumference / CYLINDER_SEGMENT_COUNT;

  useEffect(() => {
    let cancelled = false;
    setImageUrl("");
    setImageAttribution(null);
    setImageSearchError("");
    setIsLoadingImage(true);

    searchModelImage(name)
      .then(({ url, attribution }) => {
        if (cancelled) return;
        setImageUrl(url);
        setImageAttribution(attribution);
      })
      .catch((error) => {
        if (cancelled) return;
        setImageSearchError(
          error instanceof Error ? error.message : "Image search failed."
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingImage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  return (
    <Tooltip
      title={
        <>
          {name + ` M: ` + movement + "'"}
          {isLoadingImage && <div>Searching Openverse...</div>}
          {imageSearchError && <div>{imageSearchError}</div>}
          {imageAttribution && (
            <div>
              {imageAttribution.creator && `Image by ${imageAttribution.creator}. `}
              <a
                href={imageAttribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit" }}
              >
                Source
              </a>
            </div>
          )}
        </>
      }
      arrow
    >
      <div
        className={`game-model-base${is3D ? " is-3d" : ""}`}
        style={{
          backgroundImage: imageUrl ? `url(${JSON.stringify(imageUrl)})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          width: `${modelBaseWidth}px`,
          height: `${modelBaseHeight}px`,
          borderRadius: "100%",
          backgroundColor: `${isSelected ? selectedColor : color}`,
          position: "absolute",
          left: `${X * zoom}px`,
          top: `${Y * zoom}px`,
          zIndex: 1,
          transform: is3D ? `translateZ(${baseDepth}px)` : undefined,
          transformStyle: is3D ? "preserve-3d" : undefined
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.setPointerCapture(event.pointerId);
          if (event.ctrlKey && event.shiftKey) {
            dispatch(selectUnit({ armyId, unitId, selected: true }));
            startModelMove(event, unitAnchor);
          } else if (event.ctrlKey) {
            if (!isSelected) {
              dispatch(selectModel({ armyId, unitId, modelId }));
            }
            startModelMove(event, {
              X,
              Y,
              baseWidth,
              baseHeight,
              movement
            });
          } else {
            if (!isSelected) {
              dispatch(selectModel({ armyId, unitId, modelId }));
            }
            startModelMove(event, {
              X,
              Y,
              baseWidth,
              baseHeight,
              movement
            });
          }
        }}
        onPointerEnter={() => setHoveredModel({ armyId, unitId, modelId })}
        onPointerLeave={() => setHoveredModel(null)}
      >
        {is3D &&
        Array.from({ length: CYLINDER_SEGMENT_COUNT }, (_, index) => {
          const angle = (index / CYLINDER_SEGMENT_COUNT) * Math.PI * 2;
          const centerX = radiusX * Math.cos(angle);
          const centerY = radiusY * Math.sin(angle);
          const tangentAngle =
            (Math.atan2(radiusY * Math.cos(angle), -radiusX * Math.sin(angle)) *
              180) /
            Math.PI;

          return (
            <div
              key={index}
              className="game-model-cylinder-side"
              style={{
                left: `calc(50% - ${cylinderSegmentWidth / 2}px)`,
                top: `calc(50% - ${baseDepth / 2}px)`,
                width: `${cylinderSegmentWidth}px`,
                height: `${baseDepth}px`,
                transform: `translate3d(${centerX}px, ${centerY}px, ${-baseDepth / 2}px) rotateZ(${tangentAngle}deg) rotateX(90deg)`,
                backgroundColor:
                  index % 2 === 0 ? "#45423b" : "#383630"
              }}
            />
          );
        })}
        {is3D && (
        <div
          className="game-model-cylinder-bottom"
          style={{
            width: `${modelBaseWidth}px`,
            height: `${modelBaseHeight}px`,
            transform: `translateZ(${-baseDepth}px)`
          }}
        />
        )}
      </div>
    </Tooltip>
  );
}

export default GameModel;
