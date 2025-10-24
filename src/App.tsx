import { useState, useEffect, useRef } from 'react';
import OpenAI from 'openai';
import { AllModels, GradientGenerationResponseSchema, type GeneratedGradient, type GenerationStat } from './types';
import { DefaultLogo } from './DefaultLogo';
import './App.css';

const hexColorRegex = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/;

// Normalize position to 0-1 range
const normalizePosition = (position: number): number => {
    // If position is greater than 1, assume it's in 0-100 range
    if (position > 1) {
        return position / 100;
    }
    // Otherwise it's already in 0-1 range
    return position;
};

const getDefaultLogoSvg = (): string => {
    return `<svg width="85" height="57" viewBox="0 0 85 57" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M79.1013 28.6182C79.3098 13.6781 68.9761 9.88335 64.4694 8.93715C65.1345 10.8993 65.3529 13.0307 65.2239 15.0725C65.0253 18.21 63.8242 21.0287 62.3451 23.7478C63.4569 20.9988 64.3205 18.19 64.2113 15.1821C64.122 12.971 63.5959 10.5806 62.4245 8.63834L62.4444 8.67818C56.7663 -0.415353 42.1543 0.00296948 42.1543 0.00296948C42.1543 0.00296948 27.5522 -0.415353 21.8742 8.68814L21.894 8.6483C20.7227 10.5905 20.1965 12.9809 20.1072 15.1921C19.9881 18.2 20.8616 21.0087 21.9734 23.7577C20.4943 21.0386 19.2932 18.21 19.0947 15.0825C18.9656 13.0407 19.184 10.9092 19.8491 8.94711C19.8789 8.94711 19.8987 8.94711 19.9285 8.92719C15.5012 9.83355 5.19737 13.5387 5.22715 28.2497C5.62421 31.8851 7.09336 34.8831 9.58495 37.5723C8.06617 36.3472 6.72607 35.0026 5.67385 33.3393C4.99883 32.2736 4.3139 30.9887 3.91683 29.684C4.66133 28.937 5.21722 28.6182 5.21722 28.6182C5.21722 28.6182 5.21722 28.6182 5.21722 28.6083C5.21722 28.6083 5.21722 28.6083 5.21722 28.6182C5.21722 28.6182 -3.4686 33.6182 1.57414 50.112C1.57414 50.112 2.34842 52.7614 4.24441 55.0124C5.80289 56.855 8.77096 56.0881 9.307 53.7176C10.1408 50.0124 9.62466 46.3969 17.5163 42.1938C17.5163 42.1938 24.7529 41.5564 28.8923 36.9349C28.8923 36.9349 34.3321 39.3353 42.1543 39.3353C49.9765 39.3353 55.4163 36.9349 55.4163 36.9349C59.5657 41.5564 66.7923 42.1938 66.7923 42.1938C74.684 46.387 74.1678 50.0124 75.0016 53.7176C75.5376 56.0781 78.5057 56.855 80.0642 55.0124C81.9602 52.7614 82.7345 50.112 82.7345 50.112C87.7772 33.6082 79.0914 28.6182 79.0914 28.6182H79.1013ZM2.06054 44.0165C1.66348 40.6002 2.00098 36.895 3.79771 33.8971C2.01091 40.3113 2.81497 47.6419 6.07091 53.4686C3.59918 50.9786 2.46754 47.4527 2.06054 44.0264V44.0165ZM9.5651 30.2816C9.47576 30.6899 9.22759 30.8094 8.91986 30.6102C8.60221 30.4011 8.85038 29.9429 9.27722 29.9429C9.47576 29.9429 9.6048 30.0923 9.5651 30.2816ZM7.59962 28.5884C7.14299 24.9828 7.57976 21.2279 9.47576 18.0705C11.332 14.9729 14.3299 12.8016 17.834 11.9949C14.8659 13.6483 12.2453 15.71 10.4982 18.688C8.70148 21.7458 8.13566 25.1521 7.59962 28.5983V28.5884ZM10.0614 27.423C9.79341 27.0943 9.81326 26.7557 10.0912 26.7557C10.2401 26.7557 10.389 26.8752 10.4188 27.0246C10.4883 27.3931 10.26 27.6521 10.0614 27.423ZM10.6471 24.0665C10.5776 24.2358 10.4386 24.3852 10.3394 24.3852C10.2401 24.3852 10.1706 24.2458 10.1706 24.0665C10.1706 23.8972 10.3195 23.7577 10.4783 23.7577C10.6372 23.7577 10.7166 23.8972 10.6471 24.0665ZM11.7787 29.664C11.7093 29.8134 11.5703 29.9429 11.471 29.9429C11.3717 29.9429 11.3122 29.8134 11.3221 29.664C11.332 29.5146 11.471 29.3852 11.6298 29.3852C11.7887 29.3852 11.8482 29.5047 11.7787 29.664ZM12.1063 20.6801C11.8184 20.7797 11.7887 20.7498 11.8383 20.3713C11.9177 19.7239 12.0071 19.694 12.4935 20.1422C12.8707 20.4908 12.9104 20.5705 12.692 20.5705C12.553 20.5705 12.285 20.6203 12.1063 20.69V20.6801ZM13.0593 26.9947L12.7218 26.7258L13.1188 26.4768C13.4464 26.2677 13.5159 26.2876 13.5755 26.6461C13.6648 27.2139 13.4961 27.3334 13.0692 26.9947H13.0593ZM13.5953 23.429C13.4861 23.429 13.3968 23.2796 13.3869 23.0904C13.3869 22.9111 13.4663 22.7617 13.5755 22.7617C13.6847 22.7617 13.774 22.9111 13.7839 23.0904C13.7839 23.2796 13.7045 23.429 13.5953 23.429ZM14.6475 17.453C14.5483 17.4729 14.3994 17.5526 14.32 17.6422C14.1512 17.8116 14.0519 17.8414 13.9229 17.7518C13.8832 17.7219 13.8236 17.5725 13.7939 17.4231C13.7442 17.1442 13.9229 16.9052 14.0619 17.0546C14.1016 17.1044 14.2803 17.1343 14.449 17.1144C14.6972 17.0944 14.7567 17.1144 14.7865 17.2538C14.8064 17.3434 14.7468 17.4331 14.6475 17.443V17.453ZM14.9056 20.5506C14.7468 20.4111 14.7468 20.3613 14.8957 20.3016C15.0744 20.2219 15.3821 20.4609 15.3226 20.6402C15.2729 20.7896 15.124 20.7498 14.9056 20.5605V20.5506ZM16.2259 24.7936C16.0869 24.8732 16.0472 24.7238 16.1167 24.425C16.1762 24.1561 16.3053 23.937 16.4145 23.937C16.6627 23.937 16.5138 24.6342 16.2358 24.7936H16.2259ZM17.0498 15.6104C17.02 15.7 16.9307 15.6901 16.752 15.5805C16.474 15.4112 16.4542 15.0526 16.7222 15.0526C16.9009 15.0526 17.1193 15.4112 17.0498 15.6104ZM17.0895 18.4191C16.9406 17.9211 17.427 17.7518 17.8539 18.1502L18.0722 18.3594L17.7447 18.4291C17.566 18.4689 17.3476 18.5187 17.2781 18.5386C17.1987 18.5586 17.1193 18.4988 17.0895 18.4092V18.4191ZM18.1914 21.8653C18.0921 21.8852 17.9432 21.9649 17.8638 22.0545C17.695 22.2239 17.5958 22.2537 17.4667 22.1641C17.427 22.1342 17.3674 21.9848 17.3377 21.8354C17.288 21.5565 17.4667 21.3175 17.6057 21.4669C17.6454 21.5167 17.8241 21.5466 17.9928 21.5267C18.241 21.5067 18.3006 21.5267 18.3303 21.6661C18.3502 21.7557 18.2906 21.8454 18.1914 21.8553V21.8653ZM22.976 14.216C22.7973 14.3853 22.7576 14.3853 22.7675 14.1761C22.7675 14.0367 22.8767 13.8275 22.9859 13.718C23.1547 13.5487 23.1944 13.5586 23.1944 13.7578C23.1944 13.8973 23.0951 14.1064 22.976 14.2259V14.216ZM24.2466 18.0606L23.8992 17.7916L24.2963 17.5426C24.6238 17.3335 24.6933 17.3534 24.7529 17.712C24.8422 18.2797 24.6735 18.3992 24.2466 18.0606ZM26.1525 13.3096L25.6562 13.967L25.9441 12.9311C26.1426 12.214 26.3114 11.9152 26.5397 11.8554C26.9665 11.7459 26.768 12.5028 26.1525 13.3096ZM28.5151 15.7C28.4059 15.7 28.3165 15.5506 28.3066 15.3614C28.3066 15.1821 28.386 15.0327 28.4952 15.0327C28.6044 15.0327 28.6938 15.1821 28.7037 15.3614C28.7037 15.5506 28.6243 15.7 28.5151 15.7ZM29.4283 9.16623C29.3588 9.22599 29.3191 9.32559 29.3291 9.39531C29.3489 9.46503 29.3291 9.51483 29.2794 9.51483C29.2298 9.51483 29.1802 9.61443 29.1504 9.72399C29.1206 9.84351 29.0511 9.92319 28.9916 9.91323C28.932 9.90327 28.7533 9.86343 28.5945 9.83355C28.3364 9.78375 28.3066 9.74391 28.3265 9.53475C28.3463 9.25587 28.4555 9.16623 28.7533 9.16623C28.8724 9.16623 29.0114 9.10647 29.0611 9.03675C29.1603 8.8973 29.5177 8.85747 29.5475 8.98695C29.5574 9.02679 29.5077 9.10647 29.4383 9.16623H29.4283ZM31.642 14.4849C31.5427 14.5048 31.3938 14.5845 31.3144 14.6741C31.1456 14.8435 31.0464 14.8733 30.9173 14.7837C30.8776 14.7538 30.8181 14.6044 30.7883 14.455C30.7387 14.1761 30.9173 13.9371 31.0563 14.0865C31.096 14.1363 31.2747 14.1662 31.4434 14.1463C31.6916 14.1263 31.7512 14.1463 31.781 14.2857C31.8008 14.3753 31.7412 14.465 31.642 14.4749V14.4849ZM32.3468 11.7359C32.2773 12.2538 32.0291 12.1742 31.5923 11.4969C31.1655 10.8395 31.1754 10.222 31.6122 10.222C31.9398 10.222 32.4262 11.1881 32.3567 11.726L32.3468 11.7359ZM50.3339 17.7518C49.6986 22.941 48.6265 28.18 42.1841 28.17C35.7516 28.17 34.6994 22.9211 34.0343 17.7418C33.5082 13.6283 33.0019 9.51483 32.5652 5.39136C33.3593 9.46503 34.074 13.5387 34.7788 17.6323C35.5829 22.3434 36.2579 27.1342 42.1841 27.1342C48.1202 27.1342 48.7952 22.3633 49.5794 17.6422C50.2545 13.5487 50.9593 9.46503 51.7335 5.39136C51.3166 9.51483 50.8401 13.6383 50.3339 17.7518ZM34.6795 7.94114C34.749 7.89134 34.8384 7.9013 34.888 7.96106C34.9376 8.02082 35.0865 8.07062 35.2255 8.07062C35.4141 8.07062 35.4836 8.1503 35.5432 8.50886C35.6226 8.89731 35.5928 8.95707 35.3049 8.99691C35.1064 9.01683 34.9476 8.96702 34.8979 8.86742C34.6498 8.33954 34.5803 8.02082 34.6795 7.94114ZM36.377 11.8953L36.5954 12.1044L36.2678 12.1742C36.0891 12.214 35.8707 12.2638 35.8012 12.2837C35.7318 12.3036 35.6424 12.2439 35.6126 12.1542C35.4637 11.6562 35.9501 11.4869 36.377 11.8853V11.8953ZM37.598 7.06465C37.2605 6.53677 37.2704 6.48697 37.6774 6.48697C37.995 6.48697 38.2631 6.79573 38.3524 7.27382C38.412 7.61246 37.8561 7.4531 37.598 7.06465ZM38.402 11.0586C38.7395 11.0586 38.8289 11.3674 38.6204 11.8754C38.4318 12.3435 38.3921 12.3534 38.1042 12.0447C37.8164 11.7359 38.0248 11.0586 38.402 11.0586ZM41.2808 10.0029C41.3602 9.35547 41.4495 9.32559 41.9359 9.77379C42.3131 10.1224 42.3429 10.2021 42.1345 10.2021C41.9955 10.2021 41.7275 10.2519 41.5488 10.3216C41.2609 10.4212 41.2311 10.3913 41.2808 10.0128V10.0029ZM41.1815 13.9471C41.0425 14.0267 41.0028 13.8773 41.0723 13.5785C41.1319 13.3096 41.2609 13.0905 41.3701 13.0905C41.6183 13.0905 41.4694 13.7877 41.1914 13.9471H41.1815ZM41.6977 6.00889C41.5686 6.51685 41.3205 6.63637 41.112 6.26785C41.0425 6.14833 40.973 5.88937 40.9532 5.70012C40.9234 5.42124 40.9929 5.36148 41.3006 5.39136C41.8168 5.4312 41.8367 5.47104 41.7076 6.00889H41.6977ZM44.4771 7.67222C44.2191 7.36346 44.2091 7.14433 44.4374 7.03477C44.7154 6.90529 45.1621 7.32362 45.0926 7.6523C45.0231 7.99094 44.7452 8.01086 44.4771 7.68218V7.67222ZM45.3606 11.9052C45.3308 11.9949 45.2415 11.9849 45.0628 11.8754C44.7849 11.706 44.765 11.3475 45.033 11.3475C45.2117 11.3475 45.4301 11.706 45.3606 11.9052ZM44.1297 5.10252C43.9709 4.96308 43.9709 4.91328 44.1198 4.85352C44.2985 4.77384 44.6062 5.01288 44.5466 5.19216C44.497 5.34156 44.3481 5.30172 44.1297 5.11248V5.10252ZM48.3287 6.32761C47.8522 6.59653 47.8224 6.59653 47.7529 6.32761C47.6735 6.00889 47.8721 5.81965 48.2791 5.83957C48.7555 5.85949 48.7853 6.08857 48.3386 6.33757L48.3287 6.32761ZM48.3783 13.6781C48.1401 14.0267 48.0408 14.0367 47.7728 13.7777C47.5246 13.5387 47.7529 13.1005 48.1302 13.1005C48.5173 13.1005 48.6265 13.3295 48.3882 13.6781H48.3783ZM48.0408 9.71403C47.8224 9.87339 47.5743 9.80367 47.4551 9.56463C47.2963 9.24591 47.3757 9.09651 47.6636 9.16623C47.9614 9.24591 48.2096 9.59451 48.0408 9.71403ZM52.5972 12.4929C52.5177 12.2837 53.0041 11.8754 53.2126 11.975C53.3119 12.0248 53.3714 12.1343 53.3317 12.224C53.2424 12.4431 52.6567 12.6622 52.5972 12.4929ZM52.617 7.94114C52.4185 7.61246 52.4681 7.15429 52.6964 7.15429C52.7858 7.15429 53.0141 7.27382 53.1927 7.43318C53.4806 7.67222 53.5005 7.7519 53.3714 7.96106C53.163 8.28974 52.8155 8.27978 52.617 7.94114ZM53.7784 15.0227C53.56 15.0227 53.4211 14.963 53.4012 14.8634C53.3814 14.7737 53.4508 14.6343 53.56 14.5347C53.7387 14.3853 53.7685 14.3853 53.8876 14.5546C54.1457 14.9132 54.1159 15.0128 53.7784 15.0128V15.0227ZM55.1781 10.8594C54.9299 10.5407 54.9101 10.4112 55.0391 10.0925C55.1682 9.80367 55.2376 9.77379 55.3865 9.98295C55.9424 10.7499 55.7538 11.6064 55.1682 10.8495L55.1781 10.8594ZM56.3097 15.1223C56.3097 15.1223 56.2303 15.0526 56.1509 15.0526C55.7439 15.0526 55.5652 14.6243 55.8729 14.4052C56.141 14.216 56.2204 14.2259 56.27 14.4451C56.2899 14.5447 56.3891 14.7239 56.4884 14.8435C56.5877 14.963 56.6572 15.0925 56.6373 15.1323C56.5877 15.2319 56.3296 15.2219 56.3196 15.1323L56.3097 15.1223ZM59.2579 12.9112C59.2182 12.4431 59.2778 12.3136 59.4664 12.4232C59.655 12.5228 59.8932 13.2897 59.7642 13.3694C59.6351 13.4391 59.6054 13.4391 59.4267 13.3694C59.3274 13.3196 59.2778 13.21 59.2579 12.9112ZM60.0223 15.8395C59.8238 15.9391 59.6947 15.949 59.516 15.8793C59.4565 15.8494 59.4465 15.7399 59.516 15.6303C59.5954 15.4809 59.6749 15.451 59.8337 15.5008C60.1613 15.6004 60.2407 15.7299 60.0322 15.8395H60.0223ZM54.8803 5.72005C52.4284 4.5846 49.778 3.92723 47.1077 3.55871C41.5289 2.80175 35.7615 3.23999 30.4806 5.27184C27.8599 6.27781 25.7455 7.87142 23.9091 9.96303C25.1698 7.83158 26.7382 6.17821 28.8824 4.90332C31.4037 3.41927 34.213 2.54279 37.0818 2.04478C42.8591 1.05874 49.2816 1.65634 54.5428 4.37544C57.0741 5.69017 58.98 7.51286 60.4194 9.95307C58.8311 8.14034 57.084 6.72601 54.8803 5.71008V5.72005ZM61.819 14.4949C61.69 14.2558 61.6701 13.8873 61.7892 13.8873C62.0275 13.8873 62.3153 14.2459 62.2359 14.4451C62.1367 14.704 61.9481 14.7239 61.819 14.4949ZM61.9778 18.4888C61.9282 18.3096 62.2062 17.9012 62.365 17.9012C62.4245 17.9012 62.5437 17.9709 62.633 18.0606C62.7521 18.1801 62.7521 18.2598 62.633 18.3693C62.4245 18.5884 62.0275 18.6582 61.9778 18.4888ZM67.775 21.3175C67.7055 21.8354 67.4573 21.7557 67.0206 21.0785C66.5937 20.4211 66.6037 19.8036 67.0404 19.8036C67.368 19.8036 67.8544 20.7697 67.7849 21.3075L67.775 21.3175ZM67.9239 17.204C67.7452 17.2438 67.5268 17.2936 67.4574 17.3136C67.3779 17.3335 67.2985 17.2737 67.2687 17.1841C67.1198 16.6861 67.6063 16.5168 68.0331 16.9152L68.2515 17.1243L67.9239 17.194V17.204ZM68.8372 24.3553C68.6982 24.435 68.6585 24.2856 68.728 23.9868C68.7875 23.7179 68.9166 23.4988 69.0258 23.4988C69.2739 23.4988 69.125 24.196 68.8471 24.3553H68.8372ZM70.0879 18.7976C69.8298 18.4888 69.8199 18.2697 70.0482 18.1602C70.3262 18.0307 70.7729 18.449 70.7034 18.7777C70.6339 19.1163 70.3559 19.1362 70.0879 18.8076V18.7976ZM71.4181 25.9091C71.3486 26.0784 71.2096 26.2179 71.1104 26.2179C71.0111 26.2179 70.9416 26.0784 70.9416 25.9091C70.9416 25.7398 71.0905 25.6003 71.2493 25.6003C71.4082 25.6003 71.4876 25.7398 71.4181 25.9091ZM71.5868 23.0406C71.3784 23.3693 71.0309 23.3593 70.8324 23.0207C70.6339 22.692 70.6835 22.2338 70.9118 22.2338C71.0012 22.2338 71.2295 22.3533 71.4082 22.5127C71.6861 22.7518 71.7159 22.8314 71.5868 23.0406ZM66.4845 11.9849C69.9886 12.8016 72.9865 14.963 74.8428 18.0606C76.7388 21.2179 77.1755 24.9828 76.7189 28.5784C76.1829 25.1222 75.6171 21.7159 73.8203 18.6681C72.0732 15.7 69.4526 13.6283 66.4845 11.975V11.9849ZM73.4431 27.4728C73.3538 27.8812 73.1056 28.0007 72.7979 27.8015C72.4802 27.5923 72.7284 27.1342 73.1553 27.1342C73.3538 27.1342 73.4828 27.2836 73.4431 27.4728ZM73.4928 21.7358C73.5722 21.5864 73.6516 21.5565 73.8104 21.6063C74.138 21.7059 74.2174 21.8354 74.0089 21.945C73.8104 22.0446 73.6814 22.0545 73.5027 21.9848C73.4431 21.9549 73.4332 21.8454 73.5027 21.7358H73.4928ZM73.999 30.7098C73.9295 30.8592 73.7906 30.9887 73.6913 30.9887C73.592 30.9887 73.5325 30.8592 73.5424 30.7098C73.5523 30.5604 73.6913 30.431 73.8501 30.431C74.0089 30.431 74.0685 30.5505 73.999 30.7098ZM74.4556 25.8991C74.2571 25.9191 74.0983 25.8693 74.0486 25.7697C73.8005 25.2418 73.731 24.923 73.8303 24.8434C73.8997 24.7936 73.9891 24.8035 74.0387 24.8633C74.0884 24.923 74.2373 24.9728 74.3762 24.9728C74.5648 24.9728 74.6343 25.0525 74.6939 25.4111C74.7733 25.7995 74.7435 25.8593 74.4556 25.8991ZM74.7336 37.5723C77.2252 34.8831 78.7043 31.8851 79.0914 28.2497C79.0914 28.3792 79.0914 28.4887 79.0914 28.6182C79.0914 28.6182 79.6473 28.937 80.3918 29.684C79.9947 30.9887 79.3098 32.2736 78.6348 33.3393C77.5825 35.0026 76.2424 36.3472 74.7237 37.5723H74.7336ZM82.258 44.0165C81.8808 47.4427 80.7094 50.9786 78.2476 53.4586C81.5036 47.6419 82.3176 40.3113 80.5208 33.8871C82.3275 36.895 82.6352 40.5803 82.258 44.0065V44.0165Z" fill="#FF6600" />
</svg>`;
};

const applySvgGradient = (svgString: string, gradient: GeneratedGradient): string => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.querySelector('svg');

    if (!svg) {
        throw new Error('Invalid SVG');
    }

    // Generate unique gradient ID
    const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

    // Create defs element if it doesn't exist
    let defs = svg.querySelector('defs');
    if (!defs) {
        defs = doc.createElementNS('http://www.w3.org/2000/svg', 'defs');
        svg.insertBefore(defs, svg.firstChild);
    }

    // Create gradient element
    const colorStops = gradient.colorStops
        .map((stop) => {
            const stopEl = doc.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stopEl.setAttribute('offset', `${stop.position * 100}%`);
            stopEl.setAttribute('stop-color', stop.color);
            return stopEl.outerHTML;
        })
        .join('');

    let gradientElement: string;
    if (gradient.type === 'linear') {
        const angle = gradient.angle ?? 90;
        // Convert CSS angle to SVG coordinates
        // CSS: 0° = top, 90° = right, 180° = bottom, 270° = left
        // We need to convert this to SVG x1,y1,x2,y2 coordinates
        const radians = (angle * Math.PI) / 180;

        // Calculate end point (x2, y2) based on angle
        const x2 = 50 + 50 * Math.sin(radians);
        const y2 = 50 - 50 * Math.cos(radians);

        // Start point is opposite of end point
        const x1 = 50 - 50 * Math.sin(radians);
        const y1 = 50 + 50 * Math.cos(radians);

        gradientElement = `<linearGradient id="${gradientId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${colorStops}</linearGradient>`;
    } else {
        gradientElement = `<radialGradient id="${gradientId}" cx="50%" cy="50%" r="50%">${colorStops}</radialGradient>`;
    }

    defs.innerHTML += gradientElement;

    // Apply gradient to all elements with fill or stroke
    const gradientUrl = `url(#${gradientId})`;

    // Remove any existing fill/stroke colors and apply gradient
    svg.querySelectorAll('*').forEach((el) => {
        const element = el as SVGElement;
        const currentFill = element.getAttribute('fill');
        const currentStroke = element.getAttribute('stroke');

        if (currentFill && currentFill !== 'none') {
            element.setAttribute('fill', gradientUrl);
        }
        if (currentStroke && currentStroke !== 'none') {
            element.setAttribute('stroke', gradientUrl);
        }
    });

    // Also set on the SVG root if it has fill
    if (svg.getAttribute('fill') && svg.getAttribute('fill') !== 'none') {
        svg.setAttribute('fill', gradientUrl);
    }

    let serialized = new XMLSerializer().serializeToString(svg);

    // Replace color values in attributes with gradient URL
    serialized = serialized
        .replace(new RegExp(`fill="${hexColorRegex.source}"`, 'g'), `fill="${gradientUrl}"`)
        .replace(new RegExp(`stroke="${hexColorRegex.source}"`, 'g'), `stroke="${gradientUrl}"`)
        .replace(/fill="(?!none|url).*?"/g, `fill="${gradientUrl}"`)
        .replace(/stroke="(?!none|url).*?"/g, `stroke="${gradientUrl}"`);

    return serialized;
};

const MODELS: AllModels[] = [
    "gpt-5",
    "gpt-5-mini",
    "gpt-5-nano",
    "gpt-5-2025-08-07",
    "gpt-5-mini-2025-08-07",
    "gpt-5-nano-2025-08-07",
    "gpt-5-chat-latest",
    "gpt-4.1",
    "gpt-4.1-mini",
    "gpt-4.1-nano",
    "gpt-4.1-2025-04-14",
    "gpt-4.1-mini-2025-04-14",
    "gpt-4.1-nano-2025-04-14",
    "o4-mini",
    "o4-mini-2025-04-16",
    "o3",
    "o3-2025-04-16",
    "o3-mini",
    "o3-mini-2025-01-31",
    "o1",
    "o1-2024-12-17",
    "o1-preview",
    "o1-preview-2024-09-12",
    "o1-mini",
    "o1-mini-2024-09-12",
    "gpt-4o",
    "gpt-4o-2024-11-20",
    "gpt-4o-2024-08-06",
    "gpt-4o-2024-05-13",
    "gpt-4o-audio-preview",
    "gpt-4o-audio-preview-2024-10-01",
    "gpt-4o-audio-preview-2024-12-17",
    "gpt-4o-audio-preview-2025-06-03",
    "gpt-4o-mini-audio-preview",
    "gpt-4o-mini-audio-preview-2024-12-17",
    "gpt-4o-search-preview",
    "gpt-4o-mini-search-preview",
    "gpt-4o-search-preview-2025-03-11",
    "gpt-4o-mini-search-preview-2025-03-11",
    "chatgpt-4o-latest",
    "codex-mini-latest",
    "gpt-4o-mini",
    "gpt-4o-mini-2024-07-18",
    "gpt-4-turbo",
    "gpt-4-turbo-2024-04-09",
    "gpt-4-0125-preview",
    "gpt-4-turbo-preview",
    "gpt-4-1106-preview",
    "gpt-4-vision-preview",
    "gpt-4",
    "gpt-4-0314",
    "gpt-4-0613",
    "gpt-4-32k",
    "gpt-4-32k-0314",
    "gpt-4-32k-0613",
    "gpt-3.5-turbo",
    "gpt-3.5-turbo-16k",
    "gpt-3.5-turbo-0301",
    "gpt-3.5-turbo-0613",
    "gpt-3.5-turbo-1106",
    "gpt-3.5-turbo-0125",
    "gpt-3.5-turbo-16k-0613",
    "o1-pro",
    "o1-pro-2025-03-19",
    "o3-pro",
    "o3-pro-2025-06-10",
    "o3-deep-research",
    "o3-deep-research-2025-06-26",
    "o4-mini-deep-research",
    "o4-mini-deep-research-2025-06-26",
    "computer-use-preview",
    "computer-use-preview-2025-03-11",
    "gpt-5-codex",
    "gpt-5-pro",
    "gpt-5-pro-2025-10-06"
];



const DEFAULT_SYSTEM_PROMPT = `You are an expert color designer specializing in creating stunning gradient combinations for brand identities and logos.

Your expertise includes:
- Color theory and harmony (complementary, analogous, triadic, monochromatic)
- Understanding brand psychology and industry-specific color associations
- Creating visually balanced gradients with smooth or dynamic transitions
- Selecting color combinations that convey specific moods and emotions

Generate gradients that are:
- Visually appealing and professionally crafted
- Appropriate for the target industry and brand personality
- Diverse in style (mix linear and radial, vary angles and positions)
- Balanced in color distribution and contrast`;

const DEFAULT_USER_PROMPT = `Create {count} unique gradient designs for {businessName}, a company in the {industry} industry.

Requirements:
- Mix of linear and radial gradients for variety
- 2-4 color stops per gradient, positioned strategically
- Use appropriate color palettes that resonate with the {industry} industry
- Vary gradient angles (0°, 45°, 90°, 135°, 180°, etc.) for linear types
- Include different moods: some energetic, some calm, some professional
- Each gradient should feel distinct and serve different use cases

Consider the brand identity and what emotions/values the colors should convey.`;

function App() {
    const [apiKey, setApiKey] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [industry, setIndustry] = useState('');
    const [model, setModel] = useState('gpt-4o-mini');
    const [count, setCount] = useState(5);
    const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
    const [userPrompt, setUserPrompt] = useState(DEFAULT_USER_PROMPT);
    const [gradients, setGradients] = useState<GeneratedGradient[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [tokenUsage, setTokenUsage] = useState<{
        inputTokens: number;
        outputTokens: number;
        totalTokens: number;
    } | null>(null);
    const [selectedGradient, setSelectedGradient] = useState<GeneratedGradient | null>(null);
    const [customSvg, setCustomSvg] = useState<string | null>(null);
    const [generationStats, setGenerationStats] = useState<GenerationStat[]>([]);
    const [showStatsTable, setShowStatsTable] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const startTimeRef = useRef<number>(0);

    // Load generation stats from localStorage on mount
    useEffect(() => {
        const savedStats = localStorage.getItem('generationStats');
        if (savedStats) {
            try {
                setGenerationStats(JSON.parse(savedStats));
            } catch (e) {
                console.error('Error loading stats:', e);
            }
        }
    }, []);

    // Save generation stats to localStorage whenever they change
    useEffect(() => {
        if (generationStats.length > 0) {
            localStorage.setItem('generationStats', JSON.stringify(generationStats));
        }
    }, [generationStats]);

    useEffect(() => {
        if (gradients.length > 0 && !selectedGradient) {
            const firstGradient = gradients[0];
            if (firstGradient) {
                setSelectedGradient(firstGradient);
            }
        }
    }, [gradients, selectedGradient]);

    useEffect(() => {
        let interval: number | undefined;
        if (loading) {
            setElapsedTime(0);
            startTimeRef.current = Date.now();
            interval = window.setInterval(() => {
                setElapsedTime(Date.now() - startTimeRef.current);
            }, 10);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [loading]);

    const handleGenerate = async () => {
        if (!apiKey || !businessName || !industry) {
            setError('Please fill in API Key, Business Name, and Industry');
            return;
        }

        setLoading(true);
        setError('');
        setTokenUsage(null);

        try {
            const openai = new OpenAI({
                apiKey,
                dangerouslyAllowBrowser: true
            });

            const finalUserPrompt = userPrompt
                .replace(/{count}/g, count.toString())
                .replace(/{businessName}/g, businessName)
                .replace(/{industry}/g, industry);

            console.log('🎨 Generating gradients...');

            const completion = await openai.chat.completions.create({
                model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: finalUserPrompt },
                ],
                response_format: {
                    type: 'json_schema',
                    json_schema: {
                        name: 'gradient_generation',
                        strict: true,
                        schema: {
                            type: 'object',
                            properties: {
                                gradients: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            name: { type: 'string' },
                                            type: { type: 'string', enum: ['linear', 'radial'] },
                                            angle: { type: 'number' },
                                            position: {
                                                type: 'string',
                                                enum: ['center', 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right']
                                            },
                                            colorStops: {
                                                type: 'array',
                                                items: {
                                                    type: 'object',
                                                    properties: {
                                                        color: {
                                                            type: 'string',
                                                            description: 'Hex color code (e.g., #FF0000)'
                                                        },
                                                        position: {
                                                            type: 'number',
                                                            description: 'Position along gradient, 0-100 (e.g., 50)'
                                                        }
                                                    },
                                                    required: ['color', 'position'],
                                                    additionalProperties: false
                                                }
                                            },
                                            transitionStyle: {
                                                type: 'string',
                                                enum: ['smooth', 'sharp', 'ease-in', 'ease-out', 'stepped']
                                            },
                                            description: { type: 'string' }
                                        },
                                        required: ['name', 'type', 'angle', 'position', 'colorStops', 'transitionStyle', 'description'],
                                        additionalProperties: false
                                    }
                                }
                            },
                            required: ['gradients'],
                            additionalProperties: false
                        }
                    }
                }
            });

            const message = completion.choices[0]?.message;
            if (!message?.content) {
                throw new Error('No response from API');
            }

            const result = GradientGenerationResponseSchema.parse(
                JSON.parse(message.content)
            );

            // Normalize all color stop positions to 0-1 range
            const normalizedGradients = result.gradients.map(gradient => ({
                ...gradient,
                colorStops: gradient.colorStops.map(stop => ({
                    ...stop,
                    position: normalizePosition(stop.position)
                }))
            }));

            const usage = completion.usage;
            const tokenStats = {
                inputTokens: usage?.prompt_tokens || 0,
                outputTokens: usage?.completion_tokens || 0,
                totalTokens: usage?.total_tokens || 0,
            };
            setTokenUsage(tokenStats);

            // Save generation stats
            const stat: GenerationStat = {
                id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                index: generationStats.length + 1,
                timestamp: new Date().toISOString(),
                model,
                businessName,
                industry,
                prompt: finalUserPrompt,
                timeMs: Date.now() - startTimeRef.current,
                tokenIn: tokenStats.inputTokens,
                tokenOut: tokenStats.outputTokens,
                tokenTotal: tokenStats.totalTokens,
                gradientsGenerated: normalizedGradients.length,
            };

            setGenerationStats(prev => [stat, ...prev]);

            console.log(`✅ Generated ${normalizedGradients.length} gradients`);
            setGradients(normalizedGradients);
        } catch (err) {
            console.error('Error:', err);
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const copyCSS = (gradient: GeneratedGradient) => {
        const colorStops = gradient.colorStops
            .map((stop) => `${stop.color} ${stop.position * 100}%`)
            .join(', ');

        const transitionFunction = gradient.transitionStyle === 'ease-in' ? 'cubic-bezier(0.47, 0, 0.745, 0.715)'
            : gradient.transitionStyle === 'ease-out' ? 'cubic-bezier(0.39, 0.575, 0.565, 1)'
                : gradient.transitionStyle === 'sharp' ? 'cubic-bezier(0.4, 0.0, 0.6, 1)'
                    : gradient.transitionStyle === 'stepped' ? 'steps(4)'
                        : 'linear';

        const css =
            gradient.type === 'linear'
                ? `background: linear-gradient(${gradient.angle ?? 90}deg, ${colorStops});\ntransition: background ${transitionFunction} 0.3s;`
                : `background: radial-gradient(circle at ${gradient.position ?? 'center'}, ${colorStops});\ntransition: background ${transitionFunction} 0.3s;`;

        navigator.clipboard.writeText(css);
    };

    const getGradientStyle = (gradient: GeneratedGradient) => {
        const colorStops = gradient.colorStops
            .map((stop) => `${stop.color} ${stop.position * 100}%`)
            .join(', ');

        if (gradient.type === 'linear') {
            return { background: `linear-gradient(${gradient.angle ?? 90}deg, ${colorStops})` };
        } else {
            return { background: `radial-gradient(circle at ${gradient.position ?? 'center'}, ${colorStops})` };
        }
    };

    const getGradientUrl = (gradient: GeneratedGradient) => {
        const colorStops = gradient.colorStops
            .map((stop) => `${stop.color} ${stop.position * 100}%`)
            .join(', ');

        if (gradient.type === 'linear') {
            return `linear-gradient(${gradient.angle ?? 90}deg, ${colorStops})`;
        } else {
            return `radial-gradient(circle at ${gradient.position ?? 'center'}, ${colorStops})`;
        }
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type === 'image/svg+xml') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const svgContent = e.target?.result as string;
                setCustomSvg(svgContent);
            };
            reader.readAsText(file);
        }
    };

    const handleGradientClick = (gradient: GeneratedGradient) => {
        setSelectedGradient(gradient);
    };

    const handleDownloadSvg = () => {
        if (!selectedGradient) return;

        const svgContent = applySvgGradient(
            customSvg || getDefaultLogoSvg(),
            selectedGradient
        );

        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${selectedGradient.name.replace(/\s+/g, '-').toLowerCase()}-gradient.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleDownloadStatsCSV = () => {
        if (generationStats.length === 0) return;

        // Create CSV header
        const headers = [
            'Model',
            'Business Name',
            'Industry',
            'Time (s)',
            'Tokens In',
            'Tokens Out',
            'Total Tokens',
            'Gradients Generated',
            'Prompt'
        ];

        // Create CSV rows
        const rows = generationStats.map(stat => [
            stat.model,
            stat.businessName,
            stat.industry,
            (stat.timeMs / 1000).toFixed(2),
            stat.tokenIn.toString(),
            stat.tokenOut.toString(),
            stat.tokenTotal.toString(),
            stat.gradientsGenerated.toString(),
            `"${stat.prompt.replace(/"/g, '""')}"` // Escape quotes in prompt
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join('|'),
            ...rows.map(row => row.join('|'))
        ].join('\n');

        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `gradient-generation-stats-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleClearStats = () => {
        if (window.confirm('Are you sure you want to clear all generation statistics? This cannot be undone.')) {
            setGenerationStats([]);
            localStorage.removeItem('generationStats');
        }
    };

    return (
        <div className="app">
            {(loading || tokenUsage) && (
                <div className="live-timer">
                    <div className="timer-label">{loading ? 'Generating...' : 'Last Generation'}</div>
                    <div className="timer-value">{(elapsedTime / 1000).toFixed(2)}s</div>
                    {tokenUsage && (
                        <div className="token-metrics">
                            <div className="token-metric">
                                <div className="token-metric-label">Input</div>
                                <div className="token-metric-value">{tokenUsage.inputTokens.toLocaleString()}</div>
                            </div>
                            <div className="token-metric">
                                <div className="token-metric-label">Output</div>
                                <div className="token-metric-value">{tokenUsage.outputTokens.toLocaleString()}</div>
                            </div>
                            <div className="token-metric">
                                <div className="token-metric-label">Total</div>
                                <div className="token-metric-value">{tokenUsage.totalTokens.toLocaleString()}</div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="container">
                <header className="header">
                    <h1>🎨 AI Gradient Generator</h1>
                    <p>Create beautiful gradients for your brand with AI</p>
                </header>

                <div className="content">
                    <div className="left-column">
                        <div className="form-panel">
                            <div className="form-group">
                                <label>OpenAI API Key *</label>
                                <input
                                    type="password"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="sk-..."
                                />
                            </div>

                            <div className="form-group">
                                <label>Business Name *</label>
                                <input
                                    type="text"
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder="My Company"
                                />
                            </div>

                            <div className="form-group">
                                <label>Industry *</label>
                                <input
                                    type="text"
                                    value={industry}
                                    onChange={(e) => setIndustry(e.target.value)}
                                    placeholder="Technology, Fashion, Food, etc."
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Model</label>
                                    <select value={model} onChange={(e) => setModel(e.target.value)}>
                                        {MODELS.map((m) => (
                                            <option key={m} value={m}>
                                                {m}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Count</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={count}
                                        onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>System Prompt</label>
                                <textarea
                                    value={systemPrompt}
                                    onChange={(e) => setSystemPrompt(e.target.value)}
                                    rows={8}
                                    className="prompt-textarea"
                                />
                            </div>

                            <div className="form-group">
                                <label>User Prompt (use {'{count}'}, {'{businessName}'}, {'{industry}'})</label>
                                <textarea
                                    value={userPrompt}
                                    onChange={(e) => setUserPrompt(e.target.value)}
                                    rows={8}
                                    className="prompt-textarea"
                                />
                            </div>

                            {error && <div className="error">{error}</div>}

                            <button onClick={handleGenerate} disabled={loading} className="generate-btn">
                                {loading ? '⏳ Generating...' : '✨ Generate Gradients'}
                            </button>
                        </div>

                        {!loading && gradients.length > 0 && (
                            <div className="json-output-panel">
                                <h3>📋 Generated Data (JSON)</h3>
                                <pre className="json-output">
                                    <code>{JSON.stringify({ gradients }, null, 2)}</code>
                                </pre>
                            </div>
                        )}
                    </div>

                    <div className="gradients-panel">
                        {!loading && gradients.length > 0 && selectedGradient && (
                            <div className="svg-preview-section">
                                <div className="svg-preview-header">
                                    <h3>🎨 SVG Preview</h3>
                                    <div className="svg-controls">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileUpload}
                                            accept=".svg,image/svg+xml"
                                            style={{ display: 'none' }}
                                        />
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="upload-svg-btn"
                                        >
                                            📤 Upload SVG
                                        </button>
                                        {customSvg && (
                                            <button
                                                onClick={() => setCustomSvg(null)}
                                                className="reset-svg-btn"
                                            >
                                                🔄 Reset to Default
                                            </button>
                                        )}
                                        <button
                                            onClick={handleDownloadSvg}
                                            className="download-svg-btn"
                                        >
                                            💾 Download SVG
                                        </button>
                                    </div>
                                </div>
                                <div className="svg-preview-container">
                                    <div
                                        className="svg-wrapper"
                                        dangerouslySetInnerHTML={{
                                            __html: applySvgGradient(
                                                customSvg || getDefaultLogoSvg(),
                                                selectedGradient
                                            )
                                        }}
                                    />
                                </div>
                                <p className="selected-gradient-name">
                                    Currently applied: <strong>{selectedGradient.name}</strong>
                                </p>
                            </div>
                        )}

                        {loading && (
                            <div className="loading">
                                <div className="spinner"></div>
                                <p>Creating beautiful gradients...</p>
                            </div>
                        )}

                        {!loading && gradients.length === 0 && (
                            <div className="empty-state">
                                <p>👈 Fill in the form and generate your first gradient!</p>
                            </div>
                        )}

                        {!loading && gradients.length > 0 && (
                            <div className="gradient-grid">
                                {gradients.map((gradient, index) => (
                                    <div
                                        key={index}
                                        className={`gradient-card ${selectedGradient === gradient ? 'selected' : ''}`}
                                        onClick={() => handleGradientClick(gradient)}
                                    >
                                        <div className="gradient-preview" style={getGradientStyle(gradient)}></div>
                                        <div className="gradient-info">
                                            {gradient.name && <h3 className="gradient-name">{gradient.name}</h3>}
                                            <div className="gradient-header">
                                                <span className="gradient-type">{gradient.type}</span>
                                                {gradient.type === 'linear' && (
                                                    <span className="gradient-angle">{gradient.angle}°</span>
                                                )}
                                                {gradient.transitionStyle && (
                                                    <span className="gradient-transition">{gradient.transitionStyle}</span>
                                                )}
                                            </div>
                                            {gradient.description && (
                                                <p className="gradient-description">{gradient.description}</p>
                                            )}
                                            <div className="color-stops">
                                                {gradient.colorStops.map((stop, i) => (
                                                    <div key={i} className="color-stop">
                                                        <div className="color-swatch" style={{ background: stop.color }}></div>
                                                        <span className="color-code">{stop.color}</span>
                                                        <span className="stop-position">{(stop.position * 100).toFixed(0)}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <button onClick={() => copyCSS(gradient)} className="copy-btn">
                                                📋 Copy CSS
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {generationStats.length > 0 && (
                            <div className="stats-section">
                                <div className="stats-header">
                                    <h2>📊 Generation Statistics</h2>
                                    <div className="stats-actions">
                                        <button
                                            onClick={() => setShowStatsTable(!showStatsTable)}
                                            className="toggle-stats-btn"
                                        >
                                            {showStatsTable ? '🔽 Hide Table' : '▶️ Show Table'}
                                        </button>
                                        <button
                                            onClick={handleDownloadStatsCSV}
                                            className="download-csv-btn"
                                        >
                                            📥 Download CSV
                                        </button>
                                        <button
                                            onClick={handleClearStats}
                                            className="clear-stats-btn"
                                        >
                                            🗑️ Clear Stats
                                        </button>
                                    </div>
                                </div>

                                {showStatsTable && (
                                    <div className="stats-table-container">
                                        <table className="stats-table">
                                            <thead>
                                                <tr>
                                                    <th>Model</th>
                                                    <th>Business</th>
                                                    <th>Industry</th>
                                                    <th>Time</th>
                                                    <th>Tokens In</th>
                                                    <th>Tokens Out</th>
                                                    <th>Total Tokens</th>
                                                    <th>Gradients</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {generationStats.map((stat) => (
                                                    <tr key={stat.id}>

                                                        <td className="stat-model">{stat.model}</td>
                                                        <td className="stat-business">{stat.businessName}</td>
                                                        <td className="stat-industry">{stat.industry}</td>
                                                        <td className="stat-time">{(stat.timeMs / 1000).toFixed(2)}s</td>
                                                        <td className="stat-tokens">{stat.tokenIn.toLocaleString()}</td>
                                                        <td className="stat-tokens">{stat.tokenOut.toLocaleString()}</td>
                                                        <td className="stat-tokens">{stat.tokenTotal.toLocaleString()}</td>
                                                        <td className="stat-count">{stat.gradientsGenerated}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                <div className="stats-summary">
                                    <div className="summary-card">
                                        <div className="summary-label">Total Generations</div>
                                        <div className="summary-value">{generationStats.length}</div>
                                    </div>
                                    <div className="summary-card">
                                        <div className="summary-label">Total Gradients Created</div>
                                        <div className="summary-value">
                                            {generationStats.reduce((sum, stat) => sum + stat.gradientsGenerated, 0)}
                                        </div>
                                    </div>
                                    <div className="summary-card">
                                        <div className="summary-label">Total Tokens Used</div>
                                        <div className="summary-value">
                                            {generationStats.reduce((sum, stat) => sum + stat.tokenTotal, 0).toLocaleString()}
                                        </div>
                                    </div>
                                    <div className="summary-card">
                                        <div className="summary-label">Avg Time per Generation</div>
                                        <div className="summary-value">
                                            {(generationStats.reduce((sum, stat) => sum + stat.timeMs, 0) / generationStats.length / 1000).toFixed(2)}s
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
