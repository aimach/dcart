// import des bibliothèques
import { useContext, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useParams, useSearchParams } from "react-router";
// import des composants
import ButtonComponent from "../../../common/button/ButtonComponent";
import SelectOptionsComponent from "../../../common/input/SelectOptionsComponent";
import ModalComponent from "../../../common/modal/ModalComponent";
import UpdatePointSetContent from "../../../common/modal/UpdatePointSetContent";
import TooltipComponent from "../../../common/tooltip/TooltipComponent";
import ErrorComponent from "../../errorComponent/ErrorComponent";
import LabelComponent from "../../inputComponent/LabelComponent";
import FormTitleComponent from "../common/FormTitleComponent";
import EditorComponent from "../wysiwygBlock/EditorComponent";
// import du contexte
import { IconOptionsContext } from "../../../../context/IconOptionsContext";
// import des custom hooks
import { POINTS_CSV_TUTORIAL_URL } from "../../../../utils/menu/tutorialLinks";
import { useTranslation } from "../../../../utils/hooks/useTranslation";
// import des services
import { useShallow } from "zustand/shallow";
import { uploadParsedPointsForSimpleMap } from "../../../../utils/api/storymap/postRequests";
import { stepInputs } from "../../../../utils/forms/storymapInputArray";
import { displayBrushCleaningButton } from "../../../../utils/functions/common";
import {
  handleCSVDownload,
  parseCSVFile,
} from "../../../../utils/functions/csv";
import { isRichTextEmpty } from "../../../../utils/functions/block";
import { getAllAttestationsIdsFromParsedPoints } from "../../../../utils/functions/map";
import {
  addLangageBetweenBrackets,
  removeLang2Inputs,
} from "../../../../utils/functions/storymap";
import { notifyError } from "../../../../utils/functions/toast";
import { useBuilderStore } from "../../../../utils/stores/storymap/builderStore";
// import des types
import type { ParseResult } from "papaparse";
import type Quill from "quill";
import type { ChangeEvent } from "react";
import type {
  allInputsType,
  blockType,
} from "../../../../utils/types/formTypes";
import type {
  CustomPointType,
  MapColorType,
  MapIconType,
  PointSetType,
} from "../../../../utils/types/mapTypes";
import type {
  BlockContentType,
  StorymapType,
} from "../../../../utils/types/storymapTypes";
// import du style
import style from "./mapForms.module.scss";
// import des icônes
import {
  ChevronLeft,
  CircleCheck,
  CircleHelp,
  CircleX,
  FileDown,
} from "lucide-react";

export type stepInputsType = {
  content1_lang1: string;
  content1_lang2: string;
  content2_lang1: string;
  content2_lang2: string;
};

interface StepFormProps {
  scrollMapContent: BlockContentType;
}

/**
 * Formulaire pour la création d'un bloc de type "step"
 */
const StepForm = ({ scrollMapContent }: StepFormProps) => {
  // on récupère la langue
  const { translation, language } = useTranslation();

  const { icons, colors } = useContext(IconOptionsContext);

  // récupération des données des stores
  const {
    storymapInfos,
    block,
    updateBlockContent,
    updateFormType,
    reload,
    setReload,
  } = useBuilderStore(useShallow((state) => state));

  // récupération de l'id de la storymap
  const { storymapId } = useParams();

  // récupération des paramètres de l'url
  const [searchParams, setSearchParams] = useSearchParams();

  const fileStatusTranslationObject =
    translation[language].backoffice.storymapFormPage.form.fileStatus;

  // récupération de l'action à effectuer (création ou édition de la step)
  const stepAction = searchParams.get("stepAction");

  // gestion de l'upload du fichier csv
  const [pointSet, setPointSet] = useState<PointSetType | null>(
    stepAction === "edit" && block?.attestations?.[0]?.attestationIds
      ? ({
          attestationIds: block.attestations[0].attestationIds,
          customPointsArray: block.attestations[0].customPointsArray,
        } as PointSetType)
      : null,
  );
  const [pointSetIdToClean, setPointSetIdToClean] = useState<string | null>(
    null,
  );
  const [pointType, setPointType] = useState<"bdd" | "custom">("bdd");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBDDPointFileUpload = (event: ChangeEvent) => {
    parseCSVFile({
      event,
      onComplete: (result: ParseResult<{ id: string } | CustomPointType>) => {
        if (result.data.length === 0) {
          notifyError("Le fichier est vide ou mal formaté");
          return;
        }

        // Validation des IDs : filtrer les lignes sans ID valide
        const validData = (result.data as { id: string }[]).filter(
          (item) =>
            item.id !== null &&
            item.id !== undefined &&
            item.id.toString().trim() !== "",
        );

        // Informer l'utilisateur s'il y a des lignes invalides
        const invalidCount = result.data.length - validData.length;
        if (invalidCount > 0) {
          notifyError(
            `${invalidCount} ligne(s) ignorée(s) : ID manquant ou invalide.`,
          );
        }

        if (validData.length === 0) {
          notifyError(
            "Aucun ID valide trouvé. Vérifiez que la colonne ID contient des données valides.",
          );
          return;
        }

        const allAttestationsIds =
          getAllAttestationsIdsFromParsedPoints(validData);
        setPointSet({
          ...pointSet,
          attestationIds: allAttestationsIds as string,
        } as PointSetType);
        setSelectedDBFile(
          (event.target as HTMLInputElement).files?.[0] ?? null,
        );
      },
      onError: () => {
        notifyError(
          "Erreur lors du chargement du fichier. Vérifier le format.",
        );
      },
    });
  };

  const handleCustomPointFileUpload = (event: ChangeEvent) => {
    parseCSVFile({
      event,
      onComplete: (result: ParseResult<{ id: string } | CustomPointType>) => {
        const parsedData = result.data as CustomPointType[];

        // Validation des données : filtrer les lignes avec des données manquantes
        const validPoints = parsedData.filter((point) => {
          const hasLatitude =
            point.latitude !== null &&
            point.latitude !== undefined &&
            !Number.isNaN(point.latitude);
          const hasLongitude =
            point.longitude !== null &&
            point.longitude !== undefined &&
            !Number.isNaN(point.longitude);
          return hasLatitude && hasLongitude;
        });

        // Informer l'utilisateur s'il y a des lignes invalides
        const invalidCount = parsedData.length - validPoints.length;
        if (invalidCount > 0) {
          notifyError(
            `${invalidCount} ligne(s) ignorée(s) : données manquantes ou invalides (latitude/longitude requises).`,
          );
        }

        if (validPoints.length === 0) {
          notifyError(
            "Aucun point valide trouvé. Vérifiez que les colonnes latitude et longitude contiennent des données valides.",
          );
          return;
        }

        setPointSet({
          ...pointSet,
          customPointsArray: validPoints,
        } as PointSetType);
        setSelectedCustomFile(
          (event.target as HTMLInputElement).files?.[0] ?? null,
        );
      },
      onError: () => {
        notifyError(
          "Erreur lors du chargement du fichier. Vérifier le format.",
        );
      },
      headerMapping: {
        Latitude: "latitude",
        latitude: "latitude",
        Longitude: "longitude",
        longitude: "longitude",
        Lieu: "location",
        location: "location",
        source_nb: "source_nb",
        sourceNb: "source_nb",
      },
      skipLines: 2,
    });
  };

  // récupération des fonctions de gestion du formulaire
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    setValue,
  } = useForm<stepInputsType>({ defaultValues: {} });

  const atLeastOneFileLoaded =
    (!pointSet?.attestationIds &&
      pointSet?.customPointsArray &&
      pointSet?.customPointsArray?.length > 0) ||
    (pointSet?.attestationIds &&
      (!pointSet?.customPointsArray ||
        pointSet.customPointsArray.length === 0)) ||
    (pointSet?.attestationIds &&
      pointSet?.customPointsArray &&
      pointSet?.customPointsArray.length > 0);

  // fonction appelée lors de la soumission du formulaire
  const handlePointSubmit = async (data: stepInputsType) => {
    try {
      if (!atLeastOneFileLoaded) {
        notifyError(
          "Veuillez charger un fichier CSV avant de soumettre le formulaire.",
        );
        return;
      }
      // titre et description obligatoires en langue 1, et en langue 2 si la storymap en a une
      if (
        isRichTextEmpty(data.content1_lang1) ||
        isRichTextEmpty(data.content2_lang1) ||
        (storymapInfos?.lang2 &&
          (isRichTextEmpty(data.content1_lang2) ||
            isRichTextEmpty(data.content2_lang2)))
      ) {
        notifyError(
          "Veuillez remplir tous les champs obligatoires du formulaire.",
        );
        return;
      }

      if (stepAction === "create") {
        let pointSetWithName = pointSet;
        if (pointSet) {
          pointSetWithName = {
            ...pointSet,
            name_fr: data.content1_lang1,
            name_en: data.content1_lang2,
          };
          // création du bloc de la carte
          await uploadParsedPointsForSimpleMap(
            data as blockType,
            pointSet[`name_${language}`] ? pointSet : pointSetWithName,
            storymapId as string,
            "step",
            stepAction as string,
            scrollMapContent.id as string,
          );
          reset();
          updateBlockContent(scrollMapContent);
        }
      } else if (stepAction === "edit" && pointSet) {
        const pointSetWithName = {
          ...pointSet,
          name_fr: data.content1_lang1,
          name_en: data.content1_lang2,
        };
        // mise à jour du bloc de la carte
        await uploadParsedPointsForSimpleMap(
          data as blockType,
          pointSet.name_en ? pointSet : pointSetWithName,
          storymapId as string,
          "step",
          stepAction as string,
          scrollMapContent.id as string,
        );
        updateBlockContent(scrollMapContent);
        reset();
      }
      // réinitialisation du formulaire
      setPointSet(null);
      setValue("content1_lang1", "");
      setValue("content1_lang2", "");
      setSearchParams({ stepAction: "create" });
      setSelectedDBFile(null);
      setSelectedCustomFile(null);
      setReload(!reload);
      const windowElement = document.querySelector(
        'section[class*="storymapFormContent"]',
      );
      if (windowElement) {
        windowElement.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du fichier :", error);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies:
  useEffect(() => {
    if (stepAction === "edit") {
      reset(block as BlockContentType);
    } else if (stepAction === "create") {
      setValue("content1_lang1", "");
      setValue("content1_lang2", "");
    }
  }, [stepAction, reset, block]);

  // biome-ignore lint/correctness/useExhaustiveDependencies:
  useEffect(() => {
    if (!block) {
      setPointSet({
        ...pointSet,
        attestationIds: "",
        customPointsArray: [],
        name: "",
        color: "",
        icon: "",
      } as PointSetType);
    }
    if (stepAction === "edit" && block?.attestations) {
      const defaultPointSet = block?.attestations[0];
      setPointSet({
        ...pointSet,
        id: defaultPointSet?.id,
        attestationIds: defaultPointSet?.attestationIds,
        color: (defaultPointSet?.color as MapColorType)?.id,
        icon: (defaultPointSet?.icon as MapIconType)?.id,
        name_fr: defaultPointSet?.[`name_${language}`],
        customPointsArray: defaultPointSet?.customPointsArray
          ? (defaultPointSet.customPointsArray as CustomPointType[])
          : [],
      } as PointSetType);
    }
  }, [stepAction, block]);

  const [selectedDBFile, setSelectedDBFile] = useState<File | null>(null);
  const [selectedCustomFile, setSelectedCustomFile] = useState<File | null>(
    null,
  );

  const quillRef = useRef<Quill | null>(null);

  const [inputs, setInputs] = useState(stepInputs);
  useEffect(() => {
    let newInputs = stepInputs;
    if (!storymapInfos?.lang2) {
      newInputs = removeLang2Inputs(stepInputs);
    }
    const newInputsWithLangInLabel = addLangageBetweenBrackets(
      newInputs,
      storymapInfos as StorymapType,
    );
    setInputs(newInputsWithLangInLabel);
  }, [storymapInfos]);

  return (
    <section key={reload.toString()}>
      {/* Utilisation de reload pour forcer le reset des wysiwyg */}
      {isModalOpen && (
        <ModalComponent
          onClose={() => {
            setIsModalOpen(false);
          }}
        >
          <UpdatePointSetContent
            idToUpdate={pointSetIdToClean as string}
            setIsModalOpen={setIsModalOpen}
            reload={reload}
            setReload={setReload}
            mapType="storymap"
            pointType={pointType}
          />
        </ModalComponent>
      )}
      <FormTitleComponent action={stepAction as string} translationKey="step" />
      <form
        onSubmit={handleSubmit(handlePointSubmit)}
        className={style.mapFormContainer}
        key={stepAction}
      >
        {inputs.map((input) => {
          if (input.type === "text") {
            return (
              <div key={input.name} className={style.mapFormInputContainer}>
                <LabelComponent
                  htmlFor={input.name}
                  label={input[`label_${language}`]}
                  description={input[`description_${language}`] ?? ""}
                  isRequired={input.required.value}
                />
                <div className={style.inputContainer}>
                  <input
                    {...register(input.name as keyof stepInputsType, {
                      required: input.required.value,
                    })}
                  />

                  {input.required.value &&
                    errors[input.name as keyof stepInputsType] && (
                      <ErrorComponent
                        message={input.required.message?.[language] as string}
                      />
                    )}
                </div>
              </div>
            );
          }
          if (input.type === "wysiwyg") {
            return (
              <div key={input.name} className={style.mapFormInputContainer}>
                <LabelComponent
                  htmlFor={input.name}
                  label={input[`label_${language}`]}
                  description={input[`description_${language}`] ?? ""}
                  isRequired={input.required.value}
                />
                <div className={style.inputContainer}>
                  <Controller
                    name={input.name as keyof allInputsType}
                    control={control}
                    render={({ field: { onChange } }) => (
                      <EditorComponent
                        key={block?.id}
                        ref={quillRef}
                        onChange={onChange}
                        defaultValue={
                          block && block.type.name !== "scroll_map"
                            ? (block[
                                `${input.name}` as keyof typeof block
                              ] as string)
                            : null
                        }
                      />
                    )}
                  />
                  {input.required.value &&
                    errors[input.name as keyof allInputsType] && (
                      <ErrorComponent
                        message={input.required.message?.[language] as string}
                      />
                    )}
                </div>
              </div>
            );
          }
        })}
        <div className={style.helpContainer}>
          <a
            href={POINTS_CSV_TUTORIAL_URL}
            target="_blank"
            rel="noreferrer"
          >
            <CircleHelp color="grey" />
            {translation[language].backoffice.mapFormPage.uploadPointsHelp}
          </a>
        </div>
        <div className={style.mapFormInputContainer}>
          <LabelComponent
            htmlFor="dbPoints"
            label={
              translation[language].backoffice.mapFormPage.pointSetForm
                .attestationIds.label
            }
            description={
              translation[language].backoffice.mapFormPage.pointSetForm
                .attestationIds.description
            }
            isRequired={false}
          />
          <div className={style.inputContainer}>
            <input
              id="dbPoints"
              type="file"
              accept=".csv"
              onChange={handleBDDPointFileUpload}
            />
            <div className={style.fileStatusAndDownloadContainer}>
              <p style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                {pointSet?.attestationIds ? (
                  <CircleCheck color="green" />
                ) : stepAction === "edit" ? (
                  <CircleX color="grey" />
                ) : null}
                {selectedDBFile
                  ? `${fileStatusTranslationObject.loadedFile} : ${selectedDBFile?.name}`
                  : pointSet?.attestationIds
                    ? fileStatusTranslationObject.fileAlreadyLoaded
                    : fileStatusTranslationObject.noFile}
              </p>

              {pointSet?.attestationIds && (
                <div className={style.downloadAndCleanContainer}>
                  <TooltipComponent
                    text={
                      translation[language].backoffice.mapFormPage.pointSetTable
                        .downloadCSV
                    }
                  >
                    <FileDown
                      cursor={"pointer"}
                      onClick={() =>
                        handleCSVDownload(
                          pointSet as PointSetType,
                          `${pointSet?.name_fr}-bdd.csv`,
                          "mapPoints",
                        )
                      }
                    />
                  </TooltipComponent>
                  <TooltipComponent text={translation[language].button.clean}>
                    {displayBrushCleaningButton(
                      pointSet.id as string,
                      false,
                      setPointSetIdToClean,
                      setIsModalOpen,
                      setPointType,
                      "bdd",
                    )}
                  </TooltipComponent>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className={style.mapFormInputContainer}>
          <LabelComponent
            htmlFor="customPoints"
            label={
              translation[language].backoffice.mapFormPage.pointSetForm
                .customPointsFile.label
            }
            description={
              translation[language].backoffice.mapFormPage.pointSetForm
                .customPointsFile.description
            }
            isRequired={false}
          />
          <div className={style.inputContainer}>
            <input
              id="customPoints"
              type="file"
              accept=".csv"
              onChange={handleCustomPointFileUpload}
            />
            <div className={style.fileStatusAndDownloadContainer}>
              <p style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                {(pointSet?.customPointsArray?.length ?? 0) > 0 ? (
                  <CircleCheck color="green" />
                ) : stepAction === "edit" ? (
                  <CircleX color="grey" />
                ) : null}
                {selectedCustomFile
                  ? `${fileStatusTranslationObject.loadedFile} : ${selectedCustomFile?.name}`
                  : (pointSet?.customPointsArray?.length ?? 0) > 0
                    ? fileStatusTranslationObject.fileAlreadyLoaded
                    : fileStatusTranslationObject.noFile}
              </p>

              {(pointSet?.customPointsArray?.length ?? 0) > 0 && (
                <div className={style.downloadAndCleanContainer}>
                  <TooltipComponent
                    text={
                      translation[language].backoffice.mapFormPage.pointSetTable
                        .downloadCSV
                    }
                  >
                    <FileDown
                      cursor={"pointer"}
                      onClick={() =>
                        handleCSVDownload(
                          pointSet as PointSetType,
                          `${pointSet?.name_fr}-custom.csv`,
                          "customPoints",
                        )
                      }
                    />
                  </TooltipComponent>
                  <TooltipComponent text={translation[language].button.clean}>
                    {displayBrushCleaningButton(
                      pointSet?.id as string,
                      false,
                      setPointSetIdToClean,
                      setIsModalOpen,
                      setPointType,
                      "custom",
                    )}
                  </TooltipComponent>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={style.mapFormInputContainer}>
          <LabelComponent
            htmlFor="colorId"
            label={
              translation[language].backoffice.mapFormPage.pointSetForm
                .pointColor.label
            }
            description={
              translation[language].backoffice.mapFormPage.pointSetForm
                .pointColor.description
            }
            isRequired={false}
          />
          <div className={style.inputContainer}>
            <SelectOptionsComponent
              selectId="colorId"
              basicOptionValue="null"
              basicOptionContent={
                translation[language].backoffice.mapFormPage.pointSetForm
                  .chooseColor
              }
              options={colors}
              onChangeFunction={(event) =>
                setPointSet({
                  ...pointSet,
                  color: event.target.value,
                } as PointSetType)
              }
              value={(pointSet?.color as string) ?? "null"}
            />
          </div>
        </div>
        <div className={style.mapFormInputContainer}>
          <LabelComponent
            htmlFor="iconId"
            label={
              translation[language].backoffice.mapFormPage.pointSetForm
                .pointIcon.label
            }
            description={
              translation[language].backoffice.mapFormPage.pointSetForm
                .pointIcon.description
            }
            isRequired={false}
          />
          <div className={style.inputContainer}>
            <SelectOptionsComponent
              selectId="iconId"
              basicOptionValue="null"
              basicOptionContent={
                translation[language].backoffice.mapFormPage.pointSetForm
                  .chooseIcon
              }
              options={icons}
              onChangeFunction={(event) =>
                setPointSet({
                  ...pointSet,
                  icon: event.target.value,
                } as PointSetType)
              }
              value={(pointSet?.icon as string) ?? "null"}
            />
          </div>
        </div>
        <div className={style.formButtonNavigation}>
          <ButtonComponent
            type="button"
            onClickFunction={() => {
              updateFormType("scroll_map");
              setSearchParams({ action: "edit" });
            }}
            color="brown"
            textContent={translation[language].common.back}
            icon={<ChevronLeft />}
          />
          <ButtonComponent
            type="submit"
            color="brown"
            textContent={
              stepAction === "create"
                ? translation[language].backoffice.storymapFormPage.form
                    .addTheStep
                : translation[language].backoffice.storymapFormPage.form
                    .modifyStep
            }
          />
        </div>
      </form>
    </section>
  );
};

export default StepForm;
